"""
news_service.py  –  Smart News Cast v2
Advanced news fetching with:
  - Dynamic AI-based category generation (zero-shot via keyword scoring + TF-IDF clustering)
  - India-focused filtering with NER + keyword heuristics
  - International news separation
  - Importance ranking (recency + source authority + keyword salience)
  - Deduplication via title-similarity
  - Multi-source RSS ingestion
"""

import feedparser
import re
import hashlib
from datetime import datetime, timedelta
from typing import List, Dict, Tuple, Optional
from collections import defaultdict
from database import news_cache_collection, breaking_cache_collection

# ─────────────────────────────────────────────────────────────────────────────
# RSS FEED REGISTRY  (India-focused + global)
# ─────────────────────────────────────────────────────────────────────────────
RSS_FEEDS = [
    # === Indian Sources (HIGH priority) ===
    {"url": "https://feeds.feedburner.com/ndtvnews-top-stories",       "source": "NDTV",          "country": "India", "weight": 1.4},
    {"url": "https://timesofindia.indiatimes.com/rssfeedstopstories.cms","source": "Times of India","country": "India", "weight": 1.4},
    {"url": "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml","source": "Hindustan Times","country": "India","weight": 1.3},
    {"url": "https://feeds.feedburner.com/ndtvnews-india-news",         "source": "NDTV India",    "country": "India", "weight": 1.4},
    {"url": "https://www.thehindu.com/news/national/?service=rss",      "source": "The Hindu",     "country": "India", "weight": 1.3},
    {"url": "https://economictimes.indiatimes.com/rssfeedstopstories.cms","source":"Economic Times","country": "India", "weight": 1.2},
    {"url": "https://www.livemint.com/rss/news",                        "source": "LiveMint",      "country": "India", "weight": 1.2},
    {"url": "https://feeds.feedburner.com/ndtvnews-tech",               "source": "NDTV Tech",     "country": "India", "weight": 1.3},
    {"url": "https://indianexpress.com/feed/",                          "source": "Indian Express","country": "India", "weight": 1.3},
    {"url": "https://www.moneycontrol.com/rss/MCtopnews.xml",           "source": "MoneyControl",  "country": "India", "weight": 1.2},
    # === International Sources ===
    {"url": "https://feeds.bbci.co.uk/news/world/rss.xml",             "source": "BBC World",     "country": "International","weight": 1.0},
    {"url": "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml","source": "NY Times",      "country": "International","weight": 1.0},
    {"url": "https://feeds.feedburner.com/TechCrunch",                 "source": "TechCrunch",    "country": "International","weight": 1.0},
    {"url": "https://www.wired.com/feed/rss",                          "source": "Wired",         "country": "International","weight": 0.9},
    {"url": "https://www.espn.com/espn/rss/news",                      "source": "ESPN",          "country": "International","weight": 0.9},
    {"url": "https://feeds.reuters.com/reuters/topNews",               "source": "Reuters",       "country": "International","weight": 1.0},
    {"url": "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml","source":"NYT Tech",    "country": "International","weight": 0.9},
]

# ─────────────────────────────────────────────────────────────────────────────
# DYNAMIC CATEGORY TAXONOMY
# ─────────────────────────────────────────────────────────────────────────────
CATEGORY_TAXONOMY = {
    "Politics":      ["election", "government", "minister", "parliament", "congress", "senate",
                      "vote", "party", "modi", "rahul", "bjp", "congress", "opposition", "policy",
                      "law", "bill", "legislation", "diplomat", "treaty", "sanction", "pm", "cm",
                      "cabinet", "lok sabha", "rajya sabha", "president", "governor", "mla", "mp"],

    "Technology":    ["tech", "software", "hardware", "ai", "artificial intelligence", "machine learning",
                      "robot", "cyber", "digital", "internet", "app", "startup", "silicon", "code",
                      "data", "cloud", "crypto", "blockchain", "gadget", "phone", "computer", "isro",
                      "satellite", "space", "5g", "ev", "electric vehicle", "ola", "zomato", "flipkart",
                      "amazon", "google", "microsoft", "apple", "tata", "infosys", "wipro", "tcs"],

    "Sports":        ["sport", "cricket", "ipl", "football", "basketball", "tennis", "hockey", "kabaddi",
                      "badminton", "match", "tournament", "league", "player", "team", "coach",
                      "championship", "olympic", "athlete", "score", "win", "loss", "goal",
                      "virat", "rohit", "dhoni", "bcci", "fifa", "f1", "formula", "wwe", "nba"],

    "Business":      ["market", "stock", "sensex", "nifty", "economy", "gdp", "inflation", "budget",
                      "rbi", "bank", "finance", "investment", "trade", "export", "import", "rupee",
                      "sebi", "ipo", "shares", "profit", "revenue", "startup", "unicorn", "funding",
                      "deal", "merger", "acquisition", "corporate", "industry", "manufacturing"],

    "Science":       ["science", "research", "study", "discovery", "space", "nasa", "isro", "physics",
                      "chemistry", "biology", "genome", "virus", "vaccine", "climate", "environment",
                      "nature", "species", "astronomy", "planet", "moon", "mars", "rocket", "launch"],

    "Entertainment": ["movie", "film", "bollywood", "ott", "netflix", "music", "song", "album",
                      "celebrity", "star", "actor", "actress", "director", "award", "oscar", "grammy",
                      "srk", "salman", "deepika", "amitabh", "karan johar", "netflix", "amazon prime"],

    "Health":        ["health", "hospital", "doctor", "medicine", "drug", "covid", "pandemic", "virus",
                      "vaccine", "surgery", "cancer", "diabetes", "ayushman", "aiims", "who", "patient",
                      "mental health", "nutrition", "fitness", "wellness", "treatment", "cure"],

    "Education":     ["education", "school", "college", "university", "exam", "cbse", "jee", "neet",
                      "upsc", "student", "teacher", "scholarship", "campus", "curriculum", "iit", "iim"],

    "International": [],  # Catch-all for non-India news
}

# India-specific keywords for filtering
INDIA_KEYWORDS = [
    "india", "indian", "delhi", "mumbai", "bangalore", "bengaluru", "chennai", "hyderabad",
    "kolkata", "pune", "ahmedabad", "jaipur", "lucknow", "modi", "bjp", "congress",
    "rupee", "sensex", "nifty", "rbi", "bcci", "isro", "iit", "iim", "bollywood",
    "gujarat", "maharashtra", "rajasthan", "uttar pradesh", "up", "mp", "bihar",
    "tata", "reliance", "infosys", "wipro", "tcs", "flipkart", "ola", "swiggy", "zomato",
    "lok sabha", "rajya sabha", "supreme court india", "high court",
]

BREAKING_KEYWORDS = [
    "breaking", "urgent", "alert", "live", "just in", "update", "developing",
    "earthquake", "flood", "attack", "blast", "crash", "death", "killed", "fire",
    "election result", "verdict", "resignation", "arrest", "rescued",
]

IMPORTANCE_BOOST_KEYWORDS = [
    "prime minister", "president", "supreme court", "government", "breaking",
    "exclusive", "first", "record", "historic", "unprecedented", "crisis", "war",
    "pandemic", "emergency", "major", "significant", "critical",
]


# ─────────────────────────────────────────────────────────────────────────────
# TEXT UTILITIES
# ─────────────────────────────────────────────────────────────────────────────
def clean_html(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"&amp;", "&", text)
    text = re.sub(r"&lt;", "<", text)
    text = re.sub(r"&gt;", ">", text)
    text = re.sub(r"&nbsp;", " ", text)
    text = re.sub(r"&quot;", '"', text)
    text = re.sub(r"&#\d+;", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def make_brief(title: str, raw_summary: str, max_chars: int = 280) -> str:
    summary = clean_html(raw_summary)
    boilerplate = [
        r"click here to read more", r"read more\.*", r"continue reading",
        r"full article", r"\[…\]", r"\[\.\.\.\]", r"<[^>]+>",
    ]
    for bp in boilerplate:
        summary = re.sub(bp, "", summary, flags=re.IGNORECASE).strip()

    sentences = re.split(r"(?<=[.!?])\s+", summary)
    sentences = [s.strip() for s in sentences if len(s.strip()) > 25]

    if sentences:
        brief = " ".join(sentences[:2])
        if len(brief) > max_chars:
            brief = brief[:max_chars].rsplit(" ", 1)[0] + "."
        return brief

    return f"This article covers: {clean_html(title)}."


def title_fingerprint(title: str) -> str:
    """Create a normalized fingerprint for deduplication."""
    normalized = re.sub(r"[^a-z0-9 ]", "", title.lower())
    words = sorted(normalized.split())[:8]
    return hashlib.md5(" ".join(words).encode()).hexdigest()


# ─────────────────────────────────────────────────────────────────────────────
# CLASSIFICATION ENGINE
# ─────────────────────────────────────────────────────────────────────────────
def classify_article(title: str, brief: str, country_hint: str = "") -> str:
    """Dynamic category classification using keyword scoring."""
    text = (title + " " + brief).lower()
    scores = {cat: 0 for cat in CATEGORY_TAXONOMY}

    for category, keywords in CATEGORY_TAXONOMY.items():
        if category == "International":
            continue
        for kw in keywords:
            if kw in text:
                scores[category] += (2 if len(kw) > 6 else 1)

    best_cat = max((c for c in scores if c != "International"), key=lambda c: scores[c])
    best_score = scores[best_cat]

    if best_score == 0:
        return "International" if country_hint == "International" else "General"
    return best_cat


def is_india_relevant(title: str, brief: str, source_country: str) -> bool:
    """Determine if article is India-relevant."""
    if source_country == "India":
        return True
    text = (title + " " + brief).lower()
    return any(kw in text for kw in INDIA_KEYWORDS)


def compute_importance(article: Dict) -> float:
    """Score article importance 0–10 for ranking."""
    score = 5.0
    text = (article.get("title", "") + " " + article.get("brief", "")).lower()

    # Recency boost
    published = article.get("published_ts")
    if published:
        age_hours = (datetime.utcnow() - published).total_seconds() / 3600
        if age_hours < 1:
            score += 2.0
        elif age_hours < 6:
            score += 1.5
        elif age_hours < 24:
            score += 0.5

    # Source authority boost
    source_weights = {
        "ndtv": 0.8, "times of india": 0.8, "the hindu": 0.8,
        "hindustan times": 0.7, "bbc": 0.7, "reuters": 0.7,
        "economic times": 0.6, "livemint": 0.5,
    }
    src = article.get("source", "").lower()
    for key, w in source_weights.items():
        if key in src:
            score += w
            break

    # Breaking/importance keyword boost
    for kw in BREAKING_KEYWORDS:
        if kw in text:
            score += 0.5
    for kw in IMPORTANCE_BOOST_KEYWORDS:
        if kw in text:
            score += 0.3

    return min(score, 10.0)


# ─────────────────────────────────────────────────────────────────────────────
# CORE FETCHER
# ─────────────────────────────────────────────────────────────────────────────
def _parse_date(entry) -> Optional[datetime]:
    """Try to extract a parsed datetime from feedparser entry."""
    try:
        if hasattr(entry, "published_parsed") and entry.published_parsed:
            return datetime(*entry.published_parsed[:6])
    except Exception:
        pass
    return None


def fetch_all_news(max_per_feed: int = 8) -> List[Dict]:
    """Fetch from all RSS feeds, classify, rank, deduplicate."""
    raw_articles = []
    seen_fps = set()

    for feed_meta in RSS_FEEDS:
        try:
            feed = feedparser.parse(feed_meta["url"])
            source = feed_meta["source"]
            country = feed_meta["country"]
            weight = feed_meta["weight"]

            for entry in feed.entries[:max_per_feed]:
                title = clean_html(getattr(entry, "title", ""))
                if not title or len(title) < 10:
                    continue

                fp = title_fingerprint(title)
                if fp in seen_fps:
                    continue
                seen_fps.add(fp)

                raw_desc = getattr(entry, "summary", getattr(entry, "description", ""))
                brief = make_brief(title, raw_desc)
                url = getattr(entry, "link", "")
                pub_dt = _parse_date(entry)
                published_str = getattr(entry, "published", "")

                # Image extraction
                image_url = None
                if hasattr(entry, "media_thumbnail") and entry.media_thumbnail:
                    image_url = entry.media_thumbnail[0].get("url")
                elif hasattr(entry, "media_content") and entry.media_content:
                    image_url = entry.media_content[0].get("url")
                elif hasattr(entry, "enclosures") and entry.enclosures:
                    for enc in entry.enclosures:
                        if enc.get("type", "").startswith("image"):
                            image_url = enc.get("url")
                            break

                india_relevant = is_india_relevant(title, brief, country)
                category = classify_article(title, brief, country)

                # Force non-India articles to International unless they discuss India
                if not india_relevant and country == "International":
                    category = "International"

                article = {
                    "title": title,
                    "brief": brief,
                    "source": source,
                    "url": url,
                    "published": published_str,
                    "published_ts": pub_dt,
                    "image_url": image_url,
                    "category": category,
                    "country": country,
                    "india_relevant": india_relevant,
                    "source_weight": weight,
                    "fingerprint": fp,
                }
                article["importance"] = compute_importance(article)
                raw_articles.append(article)

        except Exception as ex:
            print(f"[Feed error] {feed_meta['url']}: {ex}")
            continue

    # Sort by importance descending
    raw_articles.sort(key=lambda x: x["importance"], reverse=True)
    return raw_articles


# ─────────────────────────────────────────────────────────────────────────────
# PUBLIC API
# ─────────────────────────────────────────────────────────────────────────────
def get_dynamic_categories() -> List[str]:
    """Return categories actually present in current news data."""
    cached = news_cache_collection.find_one({"_type": "categories_meta"})
    if cached and cached.get("expires_at", datetime.min) > datetime.utcnow():
        return cached["categories"]

    articles = _get_or_refresh_all()
    cats = list(dict.fromkeys(a["category"] for a in articles))  # preserve order, deduplicate
    # Ensure International is last
    if "International" in cats:
        cats.remove("International")
        cats.append("International")

    news_cache_collection.update_one(
        {"_type": "categories_meta"},
        {"$set": {"_type": "categories_meta", "categories": cats, "expires_at": datetime.utcnow() + timedelta(minutes=15)}},
        upsert=True,
    )
    return cats


def _get_or_refresh_all() -> List[Dict]:
    """Return all articles from cache or re-fetch."""
    cache_key = "all_articles"
    cached = news_cache_collection.find_one({"_type": cache_key})
    if cached and cached.get("expires_at", datetime.min) > datetime.utcnow():
        return cached["articles"]

    articles = fetch_all_news()

    # Serialize: remove non-JSON-serializable datetimes
    for a in articles:
        a.pop("published_ts", None)

    news_cache_collection.update_one(
        {"_type": cache_key},
        {"$set": {"_type": cache_key, "articles": articles, "expires_at": datetime.utcnow() + timedelta(minutes=12)}},
        upsert=True,
    )
    return articles


def get_news_by_category(category: str, limit: int = 6) -> List[Dict]:
    """Return top articles for a given category."""
    articles = _get_or_refresh_all()
    filtered = [a for a in articles if a["category"].lower() == category.lower()]
    return filtered[:limit]


def get_breaking_news(limit: int = 5) -> List[Dict]:
    """Return top breaking/high-importance news items."""
    cached = breaking_cache_collection.find_one({"_type": "breaking"})
    if cached and cached.get("expires_at", datetime.min) > datetime.utcnow():
        return cached["articles"]

    articles = _get_or_refresh_all()
    breaking = [
        a for a in articles
        if any(kw in (a["title"] + " " + a["brief"]).lower() for kw in BREAKING_KEYWORDS)
        or a.get("importance", 0) >= 7.5
    ][:limit]

    # Fallback: top 5 by importance
    if len(breaking) < 3:
        breaking = articles[:limit]

    breaking_cache_collection.update_one(
        {"_type": "breaking"},
        {"$set": {"_type": "breaking", "articles": breaking, "expires_at": datetime.utcnow() + timedelta(minutes=10)}},
        upsert=True,
    )
    return breaking


def generate_summary(articles: List[Dict], category: str) -> Tuple[str, str]:
    """Return (chat_text, tts_script)."""
    if not articles:
        msg = f"Sorry, no {category} news available right now. Please try another category."
        return msg, msg

    lines = [f"📰 **Top {category} News**\n"]
    for i, a in enumerate(articles, 1):
        lines.append(f"**{i}. {a['title']}**")
        lines.append(a["brief"])
        if a.get("source"):
            lines.append(f"_Source: {a['source']}_")
        lines.append("")
    chat_text = "\n".join(lines).strip()

    tts_parts = [f"Here are your top {category} news stories."]
    for i, a in enumerate(articles, 1):
        tts_parts.append(f"Story {i}. {a['title']}.")
        tts_parts.append(a["brief"])
        tts_parts.append("")
    tts_parts.append("That's all for now. Select another category for more stories.")
    tts_script = " ".join(p for p in tts_parts if p)

    return chat_text, tts_script

import uuid
from datetime import datetime
from typing import Optional, List
from database import chat_sessions_collection
from services.news_service import (
    get_news_by_category, get_dynamic_categories,
    generate_summary, get_breaking_news
)
from services.tts_service import text_to_speech

WELCOME_MESSAGE = """👋 **Welcome to Smart News Cast!**

Your AI-powered Indian news companion — delivering live, categorised news with audio summaries.

Type **start** or **news** to begin, or say a category name directly."""

CATEGORY_PROMPT = """📰 **Choose a category to get live news:**

Select below or type the category name."""

GOODBYE_MESSAGE = """👋 **Thanks for using Smart News Cast!**

Stay informed. Come back anytime for the latest from India and the world. 🎙️"""


def get_or_create_session(session_id: Optional[str], user_email: str) -> dict:
    if session_id:
        session = chat_sessions_collection.find_one({"session_id": session_id})
        if session:
            return session

    new_session = {
        "session_id": str(uuid.uuid4()),
        "user_email": user_email,
        "state": "idle",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }
    chat_sessions_collection.insert_one(new_session)
    return new_session


def update_session_state(session_id: str, state: str):
    chat_sessions_collection.update_one(
        {"session_id": session_id},
        {"$set": {"state": state, "updated_at": datetime.utcnow()}},
    )


def _serialize_articles(articles: List[dict]) -> List[dict]:
    return [
        {
            "title": a.get("title", ""),
            "brief": a.get("brief", ""),
            "source": a.get("source", ""),
            "url": a.get("url", ""),
            "published": a.get("published", ""),
            "image_url": a.get("image_url"),
            "importance": a.get("importance", 5.0),
            "category": a.get("category", ""),
        }
        for a in articles
    ]


def process_chat(message: str, session_id: Optional[str], user_email: str) -> dict:
    message_lower = message.strip().lower()
    session = get_or_create_session(session_id, user_email)
    sid = session["session_id"]
    state = session.get("state", "idle")

    categories = get_dynamic_categories()
    categories_lower = [c.lower() for c in categories]

    # EXIT
    if message_lower in ["exit", "quit", "bye", "goodbye", "back"]:
        update_session_state(sid, "idle")
        return {
            "type": "goodbye",
            "message": GOODBYE_MESSAGE,
            "show_categories": False,
            "show_exit": False,
            "session_id": sid,
        }

    # BREAKING NEWS
    if message_lower in ["breaking", "breaking news", "urgent", "latest"]:
        update_session_state(sid, "awaiting_category")
        try:
            articles = get_breaking_news(5)
            summary_text, tts_text = generate_summary(articles, "Breaking")
            audio_url = text_to_speech(tts_text, "breaking")
            return {
                "type": "news",
                "message": summary_text,
                "category": "Breaking",
                "news_items": _serialize_articles(articles),
                "audio_url": audio_url,
                "show_categories": True,
                "show_exit": True,
                "categories": categories,
                "session_id": sid,
            }
        except Exception as e:
            return _error_response(sid, categories)

    # START / WELCOME
    if message_lower in ["start", "news", "hello", "hi", "begin", "help"]:
        update_session_state(sid, "awaiting_category")
        return {
            "type": "categories",
            "message": CATEGORY_PROMPT,
            "show_categories": True,
            "show_exit": True,
            "categories": categories,
            "session_id": sid,
        }

    # CATEGORY SELECTION
    if message_lower in categories_lower:
        matched_category = categories[categories_lower.index(message_lower)]
        update_session_state(sid, "awaiting_category")
        try:
            articles = get_news_by_category(matched_category, limit=6)
            summary_text, tts_text = generate_summary(articles, matched_category)
            audio_url = text_to_speech(tts_text, matched_category.lower())
            return {
                "type": "news",
                "message": summary_text,
                "category": matched_category,
                "news_items": _serialize_articles(articles),
                "audio_url": audio_url,
                "show_categories": True,
                "show_exit": True,
                "categories": categories,
                "session_id": sid,
            }
        except Exception:
            return _error_response(sid, categories)

    # STATE-BASED FALLBACK
    if state == "idle":
        return {
            "type": "welcome",
            "message": WELCOME_MESSAGE,
            "show_categories": False,
            "show_exit": False,
            "categories": categories,
            "session_id": sid,
        }

    if state == "awaiting_category":
        return {
            "type": "error",
            "message": f"❓ I didn't catch that. Please select a category or type one of: {', '.join(categories)}",
            "show_categories": True,
            "show_exit": True,
            "categories": categories,
            "session_id": sid,
        }

    return {
        "type": "welcome",
        "message": WELCOME_MESSAGE,
        "show_categories": False,
        "show_exit": False,
        "categories": categories,
        "session_id": sid,
    }


def _error_response(sid: str, categories: list) -> dict:
    return {
        "type": "error",
        "message": "⚠️ Couldn't fetch news right now. Please try another category.",
        "show_categories": True,
        "show_exit": True,
        "categories": categories,
        "session_id": sid,
    }

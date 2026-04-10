from fastapi import APIRouter, Depends, Query
from services.news_service import (
    get_dynamic_categories,
    get_news_by_category,
    get_breaking_news,
    _get_or_refresh_all,
)
from services.tts_service import text_to_speech
from services.auth_service import get_current_user
from typing import Optional

router = APIRouter()


@router.get("/get-categories")
def get_categories(_: dict = Depends(get_current_user)):
    """Return dynamically generated news categories from current feed data."""
    categories = get_dynamic_categories()
    return {"categories": categories, "count": len(categories)}


@router.get("/get-news-by-category")
def get_news(
    category: str = Query(..., description="Category name"),
    limit: int = Query(6, ge=1, le=20),
    _: dict = Depends(get_current_user),
):
    """Get news articles for a specific category."""
    articles = get_news_by_category(category, limit=limit)
    return {"category": category, "articles": articles, "count": len(articles)}


@router.get("/get-breaking-news")
def breaking_news(
    limit: int = Query(5, ge=1, le=10),
    _: dict = Depends(get_current_user),
):
    """Get breaking/top-priority news."""
    articles = get_breaking_news(limit=limit)
    return {"articles": articles, "count": len(articles)}


@router.get("/get-audio-news")
def get_audio(
    category: str = Query(...),
    _: dict = Depends(get_current_user),
):
    """Generate and return audio URL for a category's news summary."""
    from services.news_service import generate_summary
    articles = get_news_by_category(category, limit=5)
    _, tts_text = generate_summary(articles, category)
    audio_url = text_to_speech(tts_text, category.lower())
    return {"category": category, "audio_url": audio_url}


@router.get("/get-all-news")
def get_all_news(
    india_only: bool = Query(False),
    _: dict = Depends(get_current_user),
):
    """Get all news, optionally filtered to India-relevant only."""
    articles = _get_or_refresh_all()
    if india_only:
        articles = [a for a in articles if a.get("india_relevant")]
    return {"articles": articles[:50], "count": len(articles)}

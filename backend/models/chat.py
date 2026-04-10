from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None


class NewsItem(BaseModel):
    title: str
    brief: Optional[str] = None
    source: str
    url: str
    published: Optional[str] = None
    image_url: Optional[str] = None
    importance: Optional[float] = None
    category: Optional[str] = None


class ChatResponse(BaseModel):
    type: str
    message: str
    category: Optional[str] = None
    news_items: Optional[List[NewsItem]] = None
    audio_url: Optional[str] = None
    show_categories: bool = False
    show_exit: bool = False
    categories: Optional[List[str]] = None
    session_id: Optional[str] = None

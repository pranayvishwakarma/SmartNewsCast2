from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from routes.auth import router as auth_router
from routes.chat import router as chat_router
from routes.news import router as news_router

app = FastAPI(title="Smart News Cast API v2", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("audio_cache", exist_ok=True)
app.mount("/audio", StaticFiles(directory="audio_cache"), name="audio")

app.include_router(auth_router, prefix="", tags=["auth"])
app.include_router(chat_router, prefix="", tags=["chat"])
app.include_router(news_router, prefix="", tags=["news"])


@app.get("/")
def root():
    return {"message": "Smart News Cast API v2 is running", "version": "2.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}

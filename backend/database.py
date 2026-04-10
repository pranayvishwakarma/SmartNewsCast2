from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "smart_news_cast")

client = MongoClient(MONGO_URL)
db = client[DATABASE_NAME]

users_collection = db["users"]
chat_sessions_collection = db["chat_sessions"]
news_cache_collection = db["news_cache"]
breaking_cache_collection = db["breaking_cache"]

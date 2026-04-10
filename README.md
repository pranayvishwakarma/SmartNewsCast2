# Smart News Cast v2 🎙️

AI-powered Indian news platform with dynamic category generation, importance ranking, and neural audio summaries.

---

## Architecture

```
smart-news-cast-v2/
├── backend/          # FastAPI
│   ├── app.py
│   ├── database.py
│   ├── models/
│   ├── routes/       # /chat, /auth, /get-categories, /get-news-by-category, ...
│   └── services/     # news_service, chat_service, tts_service, auth_service
└── frontend/         # React + Vite + Tailwind
    └── src/
        ├── pages/    # Landing, Login, Signup, Chat
        └── components/ # ChatMessage, AudioPlayer, CategoryButtons, BreakingNewsBanner, ...
```

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node 18+
- MongoDB running locally (`mongod`)

---

### Backend

```bash
cd backend

# 1. Create virtualenv
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env if needed (Mongo URL, secret key)

# 4. Run
uvicorn app:app --reload --port 8000
```

Backend runs at: http://localhost:8000

---

### Frontend

```bash
cd frontend

# 1. Install
npm install

# 2. Configure
cp .env.example .env
# VITE_API_URL=http://localhost:8000

# 3. Run
npm run dev
```

Frontend runs at: http://localhost:5173

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/signup` | Create account |
| POST | `/login` | Authenticate |
| POST | `/chat` | Main chatbot handler |
| GET | `/get-categories` | Dynamic categories from live feeds |
| GET | `/get-news-by-category?category=X` | Articles for a category |
| GET | `/get-breaking-news` | Top-importance/breaking stories |
| GET | `/get-audio-news?category=X` | Generate audio URL for category |
| GET | `/get-all-news?india_only=true` | All articles, optional India filter |

---

## Intelligence Features

- **17 RSS sources** — 10 Indian (NDTV, TOI, The Hindu, etc.) + 7 international
- **Dynamic categories** — no hardcoded buckets; emerge from today's content
- **India-first filtering** — source-country + 50+ keyword NER heuristics
- **Importance scoring** — recency + source authority + breaking keyword signals
- **Deduplication** — MD5 title fingerprinting across all feeds
- **Neural TTS** — Microsoft Edge TTS `en-IN-NeerjaNeural` (Indian English)
- **12-minute cache** — fast responses, auto-refreshes every feed cycle

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | FastAPI, feedparser, edge-tts / gTTS, pymongo |
| Frontend | React 18, Vite, Tailwind CSS, Lucide |
| Database | MongoDB |
| Auth | JWT (python-jose) + bcrypt |
| Fonts | Syne (display) + DM Sans (body) |

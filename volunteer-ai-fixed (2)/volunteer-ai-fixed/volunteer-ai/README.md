# 🌍 VolunteerAI — Humanitarian Dispatch System

AI-powered system to extract community needs from field reports, score urgency, and match volunteers.

## Stack
- **Backend**: FastAPI + Google Gemini AI
- **Frontend**: React + Vite (no framework CSS — pure custom design)

## Quick Start

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env        # then add your Gemini API key
uvicorn main:app --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Open http://localhost:5173

The sample text is pre-loaded. Click **Run AI Pipeline** to see it in action.

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/structure` | Extract needs from raw text |
| POST | `/api/prioritise` | Score urgency of needs |
| POST | `/api/match` | Match volunteers to needs |
| GET | `/health` | Health check |

## Fixes Applied
- Added missing `frontend/src/main.jsx` entry point
- Added missing `vite.config.js`, `tailwind.config.js`, `postcss.config.js`
- Fixed inconsistent API response shapes (prioritise/match now return consistent `needs`/`matches` keys)
- Fixed Gemini model initialization crash when API key is missing
- Added proper error propagation with HTTP 500 on AI failures
- Added `need_id` auto-generation in structure step
- Improved Gemini prompts for more reliable JSON output
- Expanded volunteer dataset to 5 volunteers
- Redesigned frontend with dark theme, urgency indicators, match scores

# AI Meeting Intelligence System

> Upload a meeting recording or transcript → AI generates **summary**, **action items**, **decisions**, and **follow-up tasks**.

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18 + Vite + Tailwind CSS                  |
| Backend   | FastAPI + Python 3.11+                          |
| AI/LLM    | OpenAI GPT-4o-mini                              |
| Workflow  | LangGraph + LangChain                           |
| Audio STT | OpenAI Whisper                                  |

---

## Project Structure

```
AI Meeting Intelligence System/
├── backend/
│   ├── main.py          # FastAPI app — upload & analyze endpoints
│   ├── graph.py         # LangGraph workflow (parallel AI analysis)
│   ├── models.py        # Pydantic request/response models
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js       # Axios API helpers
│   │   └── components/
│   │       ├── UploadSection.jsx   # Text paste / file / audio tabs
│   │       ├── ResultsPanel.jsx    # Renders all analysis results
│   │       ├── ResultCard.jsx      # Reusable collapsible card
│   │       └── LoadingOverlay.jsx  # Animated loading state
│   ├── package.json
│   └── vite.config.js   # Proxies /api → localhost:8000
├── keys/
│   └── .env             # OPENAI_API_KEY (gitignored)
└── .gitignore
```

---

## LangGraph Workflow

```
START
  │
  ▼
[analyze node]  ←── asyncio.gather runs 4 LLM calls in parallel
  │  ├── generate_summary()
  │  ├── extract_action_items()
  │  ├── extract_decisions()
  │  └── generate_follow_up_tasks()
  │
  ▼
END  →  FastAPI returns MeetingAnalysis JSON
```

---

## Setup & Run

### 1. Add your OpenAI key

`keys/.env` already contains your key. Verify it looks like:
```env
OPENAI_API_KEY="sk-..."
```

### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn main:app --reload --port 8000
```

API docs available at **http://localhost:8000/docs**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint              | Description                              |
|--------|-----------------------|------------------------------------------|
| GET    | `/api/health`         | Health check                             |
| POST   | `/api/analyze/text`   | Analyze plain-text transcript (JSON body)|
| POST   | `/api/analyze/file`   | Upload `.txt` / `.vtt` / `.srt` file     |
| POST   | `/api/analyze/audio`  | Upload audio/video (Whisper + LangGraph) |

### Response shape

```json
{
  "session_id": "uuid",
  "summary": "The team discussed...",
  "action_items": ["[John] - Send the updated report by Friday"],
  "decisions": ["Decided to migrate to microservices architecture"],
  "follow_up_tasks": ["Schedule a follow-up call with the design team"]
}
```

---

## Supported File Types

| Input Type    | Extensions                              |
|---------------|-----------------------------------------|
| Transcript    | `.txt`, `.vtt`, `.srt`, `.md`           |
| Audio/Video   | `.mp3`, `.wav`, `.m4a`, `.mp4`, `.webm`, `.ogg`, `.flac` |

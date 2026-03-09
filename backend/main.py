"""
AI Meeting Intelligence System — FastAPI Backend
Endpoints:
  POST /api/analyze/text    — analyze a plain-text transcript
  POST /api/analyze/file    — upload a .txt or .vtt transcript file
  POST /api/analyze/audio   — upload an audio file (Whisper transcription)
  GET  /api/health          — health check
"""

import os
import uuid
import tempfile
from pathlib import Path

from dotenv import load_dotenv

# Load API keys from keys/.env (project root relative)
_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(_ROOT / "keys" / ".env")

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import openai

from models import AnalysisRequest, MeetingAnalysis
from graph import meeting_graph

 
# App setup
 

app = FastAPI(
    title="AI Meeting Intelligence System",
    description="Upload a meeting transcript or recording and get AI-generated insights.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supported extensions for Whisper (suffix is always lowercased before checking)
AUDIO_EXTENSIONS = {".mp3", ".mp4", ".wav", ".m4a", ".webm", ".ogg", ".flac"}
TEXT_EXTENSIONS = {".txt", ".vtt", ".srt", ".md"}


 
# Helpers
 

async def run_analysis(transcript: str) -> dict:
    """Invoke the LangGraph workflow and return the analysis result."""
    initial_state = {
        "transcript": transcript,
        "summary": "",
        "action_items": [],
        "decisions": [],
        "follow_up_tasks": [],
    }
    result = await meeting_graph.ainvoke(initial_state)
    return result


async def transcribe_audio(file_path: str, filename: str) -> str:
    """Use OpenAI Whisper to transcribe an audio file."""
    client = openai.AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    with open(file_path, "rb") as audio_file:
        transcription = await client.audio.transcriptions.create(
            model="whisper-1",
            file=(filename, audio_file),
        )
    return transcription.text


 
# Routes
 

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "AI Meeting Intelligence System is running"}


@app.post("/api/analyze/text", response_model=MeetingAnalysis)
async def analyze_text(request: AnalysisRequest):
    """Analyze a transcript provided as plain text in the request body."""
    if not request.transcript.strip():
        raise HTTPException(status_code=400, detail="Transcript text cannot be empty.")

    session_id = request.session_id or str(uuid.uuid4())

    try:
        result = await run_analysis(request.transcript)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    return MeetingAnalysis(
        session_id=session_id,
        summary=result["summary"],
        action_items=result["action_items"],
        decisions=result["decisions"],
        follow_up_tasks=result["follow_up_tasks"],
    )


@app.post("/api/analyze/file", response_model=MeetingAnalysis)
async def analyze_file(file: UploadFile = File(...)):
    """Upload a .txt / .vtt / .srt transcript file for analysis."""
    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in TEXT_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Supported: {', '.join(TEXT_EXTENSIONS)}",
        )

    content_bytes = await file.read()
    try:
        transcript = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        transcript = content_bytes.decode("latin-1")

    if not transcript.strip():
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    session_id = str(uuid.uuid4())

    try:
        result = await run_analysis(transcript)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    return MeetingAnalysis(
        session_id=session_id,
        summary=result["summary"],
        action_items=result["action_items"],
        decisions=result["decisions"],
        follow_up_tasks=result["follow_up_tasks"],
    )


@app.post("/api/analyze/audio", response_model=MeetingAnalysis)
async def analyze_audio(file: UploadFile = File(...)):
    """Upload an audio/video recording — Whisper transcribes it, then the graph analyzes it."""
    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in AUDIO_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio type '{suffix}'. Supported: {', '.join(AUDIO_EXTENSIONS)}",
        )

    content_bytes = await file.read()
    session_id = str(uuid.uuid4())

    # Write to a temp file for Whisper
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(content_bytes)
        tmp_path = tmp.name

    try:
        transcript = await transcribe_audio(tmp_path, file.filename or f"audio{suffix}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")
    finally:
        Path(tmp_path).unlink(missing_ok=True)

    if not transcript.strip():
        raise HTTPException(status_code=400, detail="Could not transcribe audio — file may be silent or corrupted.")

    try:
        result = await run_analysis(transcript)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    return MeetingAnalysis(
        session_id=session_id,
        summary=result["summary"],
        action_items=result["action_items"],
        decisions=result["decisions"],
        follow_up_tasks=result["follow_up_tasks"],
    )

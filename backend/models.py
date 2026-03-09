from pydantic import BaseModel
from typing import List, Optional


class MeetingAnalysis(BaseModel):
    session_id: str
    summary: str
    action_items: List[str]
    decisions: List[str]
    follow_up_tasks: List[str]


class AnalysisRequest(BaseModel):
    transcript: str
    session_id: Optional[str] = None


class ErrorResponse(BaseModel):
    detail: str

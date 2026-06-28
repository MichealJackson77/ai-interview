from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class InterviewStart(BaseModel):
    interview_type: str
    difficulty: Optional[str] = "medium"
    company: str
    role: str

class QuestionRequest(BaseModel):
    interview_id: int
    answer: Optional[str] = None

class InterviewSummary(BaseModel):
    id: int
    interview_type: str
    difficulty: Optional[str]
    company: Optional[str]
    role: Optional[str]
    status: str
    started_at: datetime
    completed_at: Optional[datetime]
    questions: Optional[List[str]] = None
    current_question_index: int
    feedback: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

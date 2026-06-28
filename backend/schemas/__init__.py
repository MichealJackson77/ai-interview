from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List, Dict, Any

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    target_role: Optional[str] = None
    experience_level: Optional[str] = None
    target_company: Optional[str] = None
    skills: Optional[List[str]] = None
    ats_score: Optional[int] = None
    improvements: Optional[List[str]] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    target_role: Optional[str] = None
    experience_level: Optional[str] = None
    target_company: Optional[str] = None
    skills: Optional[List[str]] = None

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    resume_filename: Optional[str] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

from .interview import InterviewStart, QuestionRequest, InterviewSummary
from .feedback import ResumeUploadResponse, FeedbackResponse, ProgressResponse, CodingProblem

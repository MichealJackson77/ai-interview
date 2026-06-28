from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class ResumeUploadResponse(BaseModel):
    message: str
    filename: str
    text_length: int
    skills_detected: List[str]
    experience_level: str
    suggested_roles: List[str]

class FeedbackResponse(BaseModel):
    id: int
    overall_score: int
    technical_score: int
    communication_score: int
    problem_solving_score: int
    strengths: List[str]
    weaknesses: List[str]
    recommendations: List[str]
    detailed_feedback: str
    created_at: datetime

    class Config:
        from_attributes = True

class ProgressResponse(BaseModel):
    total_interviews: int
    average_score: int
    technical_avg: int
    communication_avg: int
    problem_solving_avg: int
    weak_areas: List[str]
    strong_areas: List[str]

class CodingProblem(BaseModel):
    id: str
    title: str
    description: str
    difficulty: str
    examples: List[Dict[str, str]]
    starter_code: str
    solution: str
    test_cases: List[Dict[str, Any]]

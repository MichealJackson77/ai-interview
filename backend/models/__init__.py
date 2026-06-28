from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    target_role = Column(String(255))
    experience_level = Column(String(100))
    target_company = Column(String(255))
    skills = Column(JSON)
    resume_text = Column(Text)
    resume_filename = Column(String(255))
    is_active = Column(Boolean, default=True)
    ats_score = Column(Integer)
    improvements = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    interviews = relationship("InterviewSession", back_populates="user")
    feedbacks = relationship("Feedback", back_populates="user")


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    interview_type = Column(String(100), nullable=False)
    difficulty = Column(String(50))
    company = Column(String(255))
    role = Column(String(255))
    status = Column(String(50), default="pending")
    questions = Column(JSON)
    answers = Column(JSON)
    current_question_index = Column(Integer, default=0)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime)

    user = relationship("User", back_populates="interviews")
    feedback = relationship("Feedback", back_populates="interview", uselist=False)


class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    overall_score = Column(Integer)
    technical_score = Column(Integer)
    communication_score = Column(Integer)
    problem_solving_score = Column(Integer)
    strengths = Column(JSON)
    weaknesses = Column(JSON)
    recommendations = Column(JSON)
    detailed_feedback = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="feedbacks")
    interview = relationship("InterviewSession", back_populates="feedback")


class Progress(Base):
    __tablename__ = "progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    total_interviews = Column(Integer, default=0)
    average_score = Column(Integer, default=0)
    technical_avg = Column(Integer, default=0)
    communication_avg = Column(Integer, default=0)
    problem_solving_avg = Column(Integer, default=0)
    weak_areas = Column(JSON)
    strong_areas = Column(JSON)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

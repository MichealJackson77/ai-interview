from sqlalchemy.orm import Session
from models import User, InterviewSession, Feedback, Progress
from schemas import UserCreate, UserUpdate
from utils.security import get_password_hash, verify_password, create_access_token, decode_access_token
from jose import JWTError
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from fastapi.responses import JSONResponse
from services.ai_service import analyze_resume
from datetime import datetime

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/token")

def get_db():
    from database import SessionLocal
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()

def create_user(db: Session, user: UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = User(
        email=user.email,
        hashed_password=hashed_password,
        full_name=user.full_name,
        target_role=user.target_role,
        experience_level=user.experience_level,
        target_company=user.target_company,
        skills=user.skills
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user:
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    email: str = payload.get("sub")
    if email is None:
        raise credentials_exception
    user = get_user_by_email(db, email=email)
    if user is None:
        raise credentials_exception
    return user

def update_user_profile(db: Session, user_id: int, profile: UserUpdate):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return None
    update_data = profile.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user

def create_interview_session(db: Session, user_id: int, interview_type: str, difficulty: str, company: str, role: str):
    session = InterviewSession(
        user_id=user_id,
        interview_type=interview_type,
        difficulty=difficulty,
        company=company,
        role=role,
        status="in_progress"
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session

def update_interview_questions(db: Session, session_id: int, questions: list):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if session:
        session.questions = questions
        db.commit()
    return session

def update_interview_answer(db: Session, session_id: int, answer: str):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if session:
        current_answers = list(session.answers) if session.answers else []
        current_answers.append(answer)
        session.answers = current_answers
        session.current_question_index += 1
        db.commit()
    return session


def complete_interview(db: Session, session_id: int):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if session:
        session.status = "completed"
        session.completed_at = datetime.utcnow()
        db.commit()
    return session

def create_feedback(db: Session, interview_id: int, user_id: int, report: dict):
    feedback = Feedback(
        interview_id=interview_id,
        user_id=user_id,
        overall_score=report.get("overall_score"),
        technical_score=report.get("technical_score"),
        communication_score=report.get("communication_score"),
        problem_solving_score=report.get("problem_solving_score"),
        strengths=report.get("strengths"),
        weaknesses=report.get("weaknesses"),
        recommendations=report.get("recommendations"),
        detailed_feedback=report.get("summary")
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback

def get_user_progress(db: Session, user_id: int):
    from sqlalchemy import func
    result = db.query(
        func.count(InterviewSession.id).label("total_interviews"),
        func.avg(Feedback.overall_score).label("average_score"),
        func.avg(Feedback.technical_score).label("technical_avg"),
        func.avg(Feedback.communication_score).label("communication_avg"),
        func.avg(Feedback.problem_solving_score).label("problem_solving_avg")
    ).outerjoin(Feedback, InterviewSession.id == Feedback.interview_id)\
     .filter(InterviewSession.user_id == user_id, InterviewSession.status == "completed")\
     .first()

    tech = result.technical_avg or 0
    comm = result.communication_avg or 0
    prob = result.problem_solving_avg or 0

    strong = []
    weak = []

    if tech > 0:
        if tech >= 75:
            strong.append("Technical Concepts")
        else:
            weak.append("Technical & Code Architecture")
            
    if comm > 0:
        if comm >= 75:
            strong.append("Verbal Communication")
        else:
            weak.append("Communication & Explanation")
            
    if prob > 0:
        if prob >= 75:
            strong.append("Problem Solving & Logic")
        else:
            weak.append("Edge Case Handling & Optimization")

    return {
        "total_interviews": result.total_interviews or 0,
        "average_score": int(result.average_score or 0),
        "technical_avg": int(tech),
        "communication_avg": int(comm),
        "problem_solving_avg": int(prob),
        "weak_areas": weak,
        "strong_areas": strong
    }

def get_user_progress(db: Session, user_id: int):
    from sqlalchemy import func
    result = db.query(
        func.count(InterviewSession.id).label("total_interviews"),
        func.avg(Feedback.overall_score).label("average_score"),
        func.avg(Feedback.technical_score).label("technical_avg"),
        func.avg(Feedback.communication_score).label("communication_avg"),
        func.avg(Feedback.problem_solving_score).label("problem_solving_avg")
    ).outerjoin(Feedback, InterviewSession.id == Feedback.interview_id)\
     .filter(InterviewSession.user_id == user_id, InterviewSession.status == "completed")\
     .first()

    tech = result.technical_avg or 0
    comm = result.communication_avg or 0
    prob = result.problem_solving_avg or 0

    strong = []
    weak = []

    if tech > 0:
        if tech >= 75:
            strong.append("Technical Concepts")
        else:
            weak.append("Technical & Code Architecture")
            
    if comm > 0:
        if comm >= 75:
            strong.append("Verbal Communication")
        else:
            weak.append("Communication & Explanation")
            
    if prob > 0:
        if prob >= 75:
            strong.append("Problem Solving & Logic")
        else:
            weak.append("Edge Case Handling & Optimization")

    return {
        "total_interviews": result.total_interviews or 0,
        "average_score": int(result.average_score or 0),
        "technical_avg": int(tech),
        "communication_avg": int(comm),
        "problem_solving_avg": int(prob),
        "weak_areas": weak,
        "strong_areas": strong
    }

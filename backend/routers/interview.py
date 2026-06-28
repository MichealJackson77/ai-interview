from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from schemas import InterviewStart, InterviewSummary
from schemas.interview import QuestionRequest
from models import InterviewSession, Feedback, User as UserModel
from services.auth_service import (
    get_current_user, get_db, create_interview_session,
    update_interview_questions, update_interview_answer,
    complete_interview, create_feedback
)
from services.ai_service import generate_interview_questions, evaluate_answer, generate_final_report
from typing import List, Dict, Any

router = APIRouter(prefix="/api/interview", tags=["interview"])

@router.post("/start", response_model=Dict[str, Any])
def start_interview(interview: InterviewStart, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(UserModel).filter(UserModel.id == current_user.id).first()
    profile = {
        "target_role": interview.role or user.target_role or "Software Engineer",
        "experience_level": user.experience_level or "Mid",
        "target_company": interview.company or user.target_company,
        "skills": user.skills or [],
        "difficulty": interview.difficulty or "medium"
    }

    questions = generate_interview_questions(profile, interview.interview_type, count=15)
    
    session = create_interview_session(
        db, current_user.id, interview.interview_type,
        interview.difficulty, interview.company, interview.role
    )
    update_interview_questions(db, session.id, questions)

    return {
        "interview_id": session.id,
        "questions": questions,
        "total_questions": len(questions),
        "current_index": 0
    }

@router.post("/answer", response_model=Dict[str, Any])
def submit_answer(request: QuestionRequest, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == request.interview_id,
        InterviewSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    
    if session.status != "in_progress":
        raise HTTPException(status_code=400, detail="Interview already completed")

    questions = session.questions or []
    current_idx = session.current_question_index
    question = questions[current_idx] if current_idx < len(questions) else ""

    evaluation = evaluate_answer(question, request.answer, session.role or "Software Engineer", session.difficulty or "medium")
    update_interview_answer(db, session.id, request.answer)

    is_complete = session.current_question_index >= len(questions)
    
    if is_complete:
        complete_interview(db, session.id)
        answers = (session.answers or []) + [request.answer]
        report = generate_final_report(questions, answers, session.role or "Software Engineer", session.difficulty or "medium")
        create_feedback(db, session.id, current_user.id, report)
        return {
            "status": "completed",
            "current_index": session.current_question_index,
            "total": len(questions),
            "feedback": report
        }

    next_question = questions[session.current_question_index]
    return {
        "status": "in_progress",
        "current_index": session.current_question_index,
        "total": len(questions),
        "evaluation": evaluation,
        "next_question": next_question
    }

@router.get("/history", response_model=List[Dict[str, Any]])
def get_interview_history(current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    sessions = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id).order_by(InterviewSession.started_at.desc()).all()
    result = []
    for s in sessions:
        item = {
            "id": s.id,
            "interview_type": s.interview_type,
            "difficulty": s.difficulty,
            "company": s.company,
            "role": s.role,
            "status": s.status,
            "started_at": s.started_at,
            "completed_at": s.completed_at,
            "current_question_index": s.current_question_index,
            "total_questions": len(s.questions) if s.questions else 0
        }
        if s.feedback:
            item["feedback"] = {
                "overall_score": s.feedback.overall_score,
                "strengths": s.feedback.strengths,
                "weaknesses": s.feedback.weaknesses
            }
        result.append(item)
    return result

@router.get("/{interview_id}/feedback", response_model=Dict[str, Any])
def get_feedback(interview_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == interview_id,
        InterviewSession.user_id == current_user.id
    ).first()
    if not session or not session.feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")
    f = session.feedback
    return {
        "overall_score": f.overall_score,
        "technical_score": f.technical_score,
        "communication_score": f.communication_score,
        "problem_solving_score": f.problem_solving_score,
        "strengths": f.strengths,
        "weaknesses": f.weaknesses,
        "recommendations": f.recommendations,
        "detailed_feedback": f.detailed_feedback,
        "created_at": f.created_at,
        "questions": session.questions,
        "answers": session.answers
    }

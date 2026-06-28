from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from schemas import ProgressResponse
from services.auth_service import get_current_user, get_db, get_user_progress

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/progress", response_model=ProgressResponse)
def get_progress(current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    progress = get_user_progress(db, current_user.id)
    return ProgressResponse(**progress)

@router.get("/stats")
def get_stats(current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    from models import InterviewSession, Feedback
    total = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id).count()
    completed = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id, InterviewSession.status == "completed").count()
    in_progress = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id, InterviewSession.status == "in_progress").count()
    
    recent_sessions = db.query(InterviewSession).filter(
        InterviewSession.user_id == current_user.id,
        InterviewSession.status == "completed"
    ).order_by(InterviewSession.started_at.desc()).limit(5).all()

    recent = []
    for s in recent_sessions:
        item = {
            "id": s.id,
            "interview_type": s.interview_type,
            "status": s.status,
            "started_at": s.started_at,
            "score": s.feedback.overall_score if s.feedback else None
        }
        recent.append(item)

    return {
        "total_interviews": total,
        "completed": completed,
        "in_progress": in_progress,
        "recent_sessions": recent
    }

import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from schemas import User as UserSchema
from services.auth_service import get_current_user, get_db
from services.ai_service import analyze_resume

router = APIRouter(prefix="/api/resume", tags=["resume"])

@router.post("/upload")
def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form(...),
    current_user: UserSchema = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from models import User as UserModel
    user = db.query(UserModel).filter(UserModel.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    file_location = f"uploads/{current_user.id}_{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    text = ""
    if file.filename.endswith(".pdf"):
        import PyPDF2
        with open(file_location, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            text = " ".join([page.extract_text() or "" for page in reader.pages])
    elif file.filename.endswith(".docx"):
        import docx
        doc = docx.Document(file_location)
        text = " ".join([p.text for p in doc.paragraphs])
    else:
        text = "Unsupported file format"

    # Validate that the uploaded document contains resume keywords
    text_lower = text.lower()
    resume_keywords = ['education', 'experience', 'skills', 'work', 'project', 'history', 'employment', 'qualification', 'resume', 'cv', 'courses', 'certifications']
    match_count = sum(1 for keyword in resume_keywords if keyword in text_lower)
    
    if len(text) < 150 or match_count < 2:
        raise HTTPException(status_code=400, detail="The uploaded file does not appear to be a valid resume. Please upload a PDF/DOCX resume containing education, experience, or skills details.")

    user.resume_text = text[:5000]
    user.resume_filename = file.filename
    user.target_role = target_role
    db.commit()
    db.refresh(user)

    analysis = analyze_resume(text, target_role)
    user.skills = analysis.get("skills", [])
    user.experience_level = analysis.get("experience_level")
    user.ats_score = analysis.get("ats_score", 0)
    user.improvements = analysis.get("improvements", [])
    db.commit()
    db.refresh(user)

    return {
        "message": "Resume uploaded and analyzed successfully",
        "filename": file.filename,
        "text_length": len(text),
        "skills_detected": analysis.get("skills", []),
        "experience_level": analysis.get("experience_level"),
        "suggested_roles": analysis.get("suggested_roles", []),
        "ats_score": analysis.get("ats_score", 0),
        "improvements": analysis.get("improvements", [])
    }

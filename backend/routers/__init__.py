from fastapi import APIRouter
from . import auth, interview, resume, dashboard

router = APIRouter()
router.include_router(auth.router)
router.include_router(interview.router)
router.include_router(resume.router)
router.include_router(dashboard.router)

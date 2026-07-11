from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.meeting import DashboardResponse
from app.services.meeting_service import MeetingService
router = APIRouter(tags=["dashboard"])
@router.get("/dashboard", response_model=DashboardResponse)
def dashboard(db: Session = Depends(get_db)): return MeetingService().dashboard(db)

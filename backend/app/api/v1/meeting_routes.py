from uuid import UUID
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.meeting import InstantMeetingCreate, MeetingJoin, MeetingResponse, ScheduledMeetingCreate
from app.schemas.participant import ParticipantResponse
from app.services.meeting_service import MeetingService
router = APIRouter(prefix="/meetings", tags=["meetings"])
service = MeetingService()
@router.get("", response_model=list[MeetingResponse])
def list_meetings(db: Session = Depends(get_db)): return service.meetings.list(db)
@router.post("/create", response_model=MeetingResponse, status_code=status.HTTP_201_CREATED)
def create_meeting(payload: InstantMeetingCreate, db: Session = Depends(get_db)): return service.create_instant(db, payload)
@router.post("/schedule", response_model=MeetingResponse, status_code=status.HTTP_201_CREATED)
def schedule_meeting(payload: ScheduledMeetingCreate, db: Session = Depends(get_db)): return service.schedule(db, payload)
@router.post("/join", response_model=ParticipantResponse, status_code=status.HTTP_201_CREATED)
def join_meeting(payload: MeetingJoin, db: Session = Depends(get_db)): return service.join(db, payload)
@router.get("/{meeting_uuid}", response_model=MeetingResponse)
def get_meeting(meeting_uuid: UUID, db: Session = Depends(get_db)): return service.get(db, meeting_uuid)
@router.patch("/{meeting_uuid}/end", response_model=MeetingResponse)
def end_meeting(meeting_uuid: UUID, db: Session = Depends(get_db)): return service.end(db, meeting_uuid)
@router.delete("/{meeting_uuid}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_uuid: UUID, db: Session = Depends(get_db)): service.delete(db, meeting_uuid); return Response(status_code=204)
@router.get("/{meeting_uuid}/participants", response_model=list[ParticipantResponse])
def participants(meeting_uuid: UUID, db: Session = Depends(get_db)): return service.get(db, meeting_uuid).participants

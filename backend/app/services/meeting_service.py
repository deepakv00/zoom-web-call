from datetime import datetime, timezone
from uuid import UUID
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.core.exceptions import DuplicateParticipant, MeetingAlreadyEnded, MeetingNotFound
from app.models.meeting import Meeting, MeetingStatus
from app.models.participant import Participant, ParticipantStatus
from app.repositories.meeting_repository import MeetingRepository
from app.repositories.participant_repository import ParticipantRepository
from app.schemas.meeting import InstantMeetingCreate, MeetingJoin, ScheduledMeetingCreate
from app.utils.meeting_code import generate_meeting_code

class MeetingService:
    def __init__(self) -> None:
        self.meetings, self.participants = MeetingRepository(), ParticipantRepository()

    def create_instant(self, db: Session, payload: InstantMeetingCreate) -> Meeting:
        return self._create(db, payload, datetime.now(timezone.utc), MeetingStatus.LIVE)
    def schedule(self, db: Session, payload: ScheduledMeetingCreate) -> Meeting:
        return self._create(db, payload, payload.scheduled_time, MeetingStatus.UPCOMING)
    def _create(self, db: Session, payload: InstantMeetingCreate, scheduled_time: datetime, status: MeetingStatus) -> Meeting:
        code = generate_meeting_code(lambda candidate: self.meetings.get_by_code(db, candidate) is not None)
        meeting = Meeting(meeting_code=code, title=payload.title, description=payload.description, meeting_password=payload.meeting_password, scheduled_time=scheduled_time, duration_minutes=payload.duration_minutes, status=status, invite_link="pending")
        db.add(meeting); db.flush()
        meeting.invite_link = f"{get_settings().frontend_url}/meeting/{meeting.meeting_uuid}"
        self.meetings.create(db, meeting)
        self.participants.save(db, Participant(meeting_id=meeting.id, display_name=payload.host_name, is_host=True))
        return self.meetings.get_by_uuid(db, meeting.meeting_uuid) or meeting
    def get(self, db: Session, meeting_uuid: UUID) -> Meeting:
        meeting = self.meetings.get_by_uuid(db, meeting_uuid)
        if not meeting: raise MeetingNotFound("Meeting was not found")
        return meeting
    def join(self, db: Session, payload: MeetingJoin) -> Participant:
        meeting = self.meetings.get_by_code(db, payload.meeting_code)
        if not meeting: raise MeetingNotFound("Meeting was not found")
        if meeting.status in {MeetingStatus.COMPLETED, MeetingStatus.CANCELLED}: raise MeetingAlreadyEnded("This meeting has ended")
        if meeting.meeting_password and meeting.meeting_password != payload.meeting_password: raise MeetingAlreadyEnded("Invalid meeting password")
        if self.participants.exists_by_name(db, meeting.id, payload.display_name): raise DuplicateParticipant("Display name is already in use for this meeting")
        return self.participants.save(db, Participant(meeting_id=meeting.id, display_name=payload.display_name))
    def end(self, db: Session, meeting_uuid: UUID) -> Meeting:
        meeting = self.get(db, meeting_uuid)
        if meeting.status == MeetingStatus.COMPLETED: raise MeetingAlreadyEnded("Meeting has already ended")
        meeting.status = MeetingStatus.COMPLETED
        return self.meetings.create(db, meeting)
    def delete(self, db: Session, meeting_uuid: UUID) -> None: self.meetings.delete(db, self.get(db, meeting_uuid))
    def dashboard(self, db: Session) -> dict:
        upcoming = self.meetings.list_by_status(db, MeetingStatus.UPCOMING)
        live = self.meetings.list_by_status(db, MeetingStatus.LIVE)
        recent = self.meetings.list_by_status(db, MeetingStatus.COMPLETED)
        return {"upcoming": upcoming, "live": live, "recent": recent, "total_meetings": len(self.meetings.list(db)), "upcoming_count": len(upcoming), "live_count": len(live), "completed_count": len(recent)}

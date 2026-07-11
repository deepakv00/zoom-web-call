from collections.abc import Sequence
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.models.meeting import Meeting, MeetingStatus

class MeetingRepository:
    def get_by_uuid(self, db: Session, meeting_uuid: UUID) -> Meeting | None:
        return db.scalar(select(Meeting).options(selectinload(Meeting.participants)).where(Meeting.meeting_uuid == meeting_uuid))
    def get_by_code(self, db: Session, code: str) -> Meeting | None:
        return db.scalar(select(Meeting).options(selectinload(Meeting.participants)).where(Meeting.meeting_code == code))
    def list(self, db: Session) -> list[Meeting]:
        return list(db.scalars(select(Meeting).order_by(Meeting.scheduled_time.desc())))
    def list_by_status(self, db: Session, status: MeetingStatus) -> Sequence[Meeting]:
        return list(db.scalars(select(Meeting).where(Meeting.status == status).order_by(Meeting.scheduled_time)))
    def create(self, db: Session, meeting: Meeting) -> Meeting:
        db.add(meeting); db.commit(); db.refresh(meeting); return meeting
    def delete(self, db: Session, meeting: Meeting) -> None:
        db.delete(meeting); db.commit()

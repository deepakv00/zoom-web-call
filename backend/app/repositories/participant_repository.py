from sqlalchemy import select
from uuid import UUID
from sqlalchemy.orm import Session
from app.models.participant import Participant

class ParticipantRepository:
    def get(self, db: Session, participant_id: UUID) -> Participant | None:
        return db.get(Participant, participant_id)
    def exists_by_name(self, db: Session, meeting_id: int, name: str) -> bool:
        return db.scalar(select(Participant).where(Participant.meeting_id == meeting_id, Participant.display_name == name)) is not None
    def list_for_meeting(self, db: Session, meeting_id: int) -> list[Participant]:
        return list(db.scalars(select(Participant).where(Participant.meeting_id == meeting_id)))
    def save(self, db: Session, participant: Participant) -> Participant:
        db.add(participant); db.commit(); db.refresh(participant); return participant

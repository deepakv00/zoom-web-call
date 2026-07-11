from uuid import UUID
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.exceptions import ParticipantNotFound
from app.models.participant import ParticipantStatus
from app.repositories.participant_repository import ParticipantRepository
from app.schemas.participant import ParticipantResponse, ToggleState
router = APIRouter(prefix="/participants", tags=["participants"])
repository = ParticipantRepository()
def get_participant(db: Session, participant_id: UUID):
    participant = repository.get(db, participant_id)
    if not participant: raise ParticipantNotFound("Participant was not found")
    return participant
@router.patch("/{participant_id}/mute", response_model=ParticipantResponse)
def set_mute(participant_id: UUID, payload: ToggleState, db: Session = Depends(get_db)):
    participant = get_participant(db, participant_id); participant.is_muted = payload.enabled; return repository.save(db, participant)
@router.patch("/{participant_id}/camera", response_model=ParticipantResponse)
def set_camera(participant_id: UUID, payload: ToggleState, db: Session = Depends(get_db)):
    participant = get_participant(db, participant_id); participant.camera_enabled = payload.enabled; return repository.save(db, participant)
@router.delete("/{participant_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_participant(participant_id: UUID, db: Session = Depends(get_db)):
    participant = get_participant(db, participant_id); participant.status = ParticipantStatus.REMOVED; repository.save(db, participant); return Response(status_code=204)

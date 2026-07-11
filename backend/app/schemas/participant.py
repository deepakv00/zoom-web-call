from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.models.participant import ParticipantStatus

class ParticipantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    meeting_uuid: UUID
    display_name: str
    is_host: bool
    is_muted: bool
    camera_enabled: bool
    status: ParticipantStatus
    joined_at: datetime
    left_at: datetime | None

class ToggleState(BaseModel):
    enabled: bool

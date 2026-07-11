from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field, field_validator
from app.models.meeting import MeetingStatus

class MeetingBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    duration_minutes: int = Field(gt=0, le=1440)
    meeting_password: str | None = Field(default=None, min_length=1, max_length=128)

class InstantMeetingCreate(MeetingBase):
    host_name: str = Field(min_length=1, max_length=100)

class ScheduledMeetingCreate(InstantMeetingCreate):
    scheduled_time: datetime
    @field_validator("scheduled_time")
    @classmethod
    def must_be_future(cls, value: datetime) -> datetime:
        if value <= datetime.now(value.tzinfo): raise ValueError("scheduled_time must be in the future")
        return value

class MeetingJoin(BaseModel):
    meeting_code: str = Field(pattern=r"^\d{3}-\d{3}-\d{3}$")
    display_name: str = Field(min_length=1, max_length=100)
    meeting_password: str | None = None

class MeetingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    meeting_uuid: UUID
    meeting_code: str
    title: str
    description: str | None
    invite_link: str
    scheduled_time: datetime
    duration_minutes: int
    status: MeetingStatus
    created_at: datetime

class DashboardResponse(BaseModel):
    upcoming: list[MeetingResponse]
    recent: list[MeetingResponse]
    live: list[MeetingResponse]
    total_meetings: int
    upcoming_count: int
    live_count: int
    completed_count: int

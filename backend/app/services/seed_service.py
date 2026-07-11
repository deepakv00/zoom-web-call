from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.meeting import Meeting, MeetingStatus
from app.models.participant import Participant
from app.utils.meeting_code import generate_meeting_code


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(Meeting)):
        return

    now = datetime.now(timezone.utc)

    samples = [
        {
            "code": "100-200-300",
            "title": "Team Standup",
            "description": "Daily sync with the engineering team",
            "scheduled_time": now + timedelta(hours=2),
            "duration_minutes": 30,
            "status": MeetingStatus.UPCOMING,
            "host_name": "Alex Morgan",
        },
        {
            "code": "400-500-600",
            "title": "Product Planning",
            "description": "Quarterly roadmap review",
            "scheduled_time": now + timedelta(days=1),
            "duration_minutes": 60,
            "status": MeetingStatus.UPCOMING,
            "host_name": "Alex Morgan",
        },
        {
            "code": "700-800-900",
            "title": "Client Demo",
            "description": "Walkthrough for stakeholders",
            "scheduled_time": now - timedelta(days=1),
            "duration_minutes": 45,
            "status": MeetingStatus.COMPLETED,
            "host_name": "Alex Morgan",
        },
    ]

    used_codes: set[str] = set()

    for sample in samples:
        code = sample["code"]
        if code in used_codes:
            code = generate_meeting_code(lambda candidate: candidate in used_codes)
        used_codes.add(code)

        meeting = Meeting(
            meeting_code=code,
            title=sample["title"],
            description=sample["description"],
            invite_link=f"http://localhost:3000/meeting/pending",
            scheduled_time=sample["scheduled_time"],
            duration_minutes=sample["duration_minutes"],
            status=sample["status"],
        )
        db.add(meeting)
        db.flush()
        meeting.invite_link = f"http://localhost:3000/meeting/{meeting.meeting_uuid}"
        db.add(
            Participant(
                meeting_id=meeting.id,
                display_name=sample["host_name"],
                is_host=True,
            )
        )

    db.commit()

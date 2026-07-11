from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.core.database import Base, engine
from app.main import app

client = TestClient(app)


def setup_module() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def test_create_join_and_end_meeting() -> None:
    created = client.post(
        "/api/v1/meetings/create",
        json={"title": "Test meeting", "duration_minutes": 30, "host_name": "Host"},
    )
    assert created.status_code == 201
    meeting = created.json()
    joined = client.post(
        "/api/v1/meetings/join",
        json={"meeting_code": meeting["meeting_code"], "display_name": "Guest"},
    )
    assert joined.status_code == 201
    duplicate = client.post(
        "/api/v1/meetings/join",
        json={"meeting_code": meeting["meeting_code"], "display_name": "Guest"},
    )
    assert duplicate.status_code == 409
    ended = client.patch(f"/api/v1/meetings/{meeting['meeting_uuid']}/end")
    assert ended.status_code == 200
    assert ended.json()["status"] == "completed"


def test_schedule_requires_future_datetime() -> None:
    response = client.post(
        "/api/v1/meetings/schedule",
        json={
            "title": "Past",
            "duration_minutes": 30,
            "host_name": "Host",
            "scheduled_time": "2020-01-01T00:00:00Z",
        },
    )
    assert response.status_code == 422


def test_delete_meeting() -> None:
    created = client.post(
        "/api/v1/meetings/create",
        json={"title": "Delete me", "duration_minutes": 30, "host_name": "Host"},
    )
    assert created.status_code == 201
    meeting_uuid = created.json()["meeting_uuid"]

    deleted = client.delete(f"/api/v1/meetings/{meeting_uuid}")
    assert deleted.status_code == 204

    missing = client.get(f"/api/v1/meetings/{meeting_uuid}")
    assert missing.status_code == 404


def test_participant_mute_and_camera() -> None:
    created = client.post(
        "/api/v1/meetings/create",
        json={"title": "Controls", "duration_minutes": 30, "host_name": "Host"},
    )
    meeting_uuid = created.json()["meeting_uuid"]
    joined = client.post(
        "/api/v1/meetings/join",
        json={"meeting_code": created.json()["meeting_code"], "display_name": "Guest"},
    )
    participant_id = joined.json()["id"]

    muted = client.patch(
        f"/api/v1/participants/{participant_id}/mute",
        json={"enabled": True},
    )
    assert muted.status_code == 200
    assert muted.json()["is_muted"] is True

    camera_off = client.patch(
        f"/api/v1/participants/{participant_id}/camera",
        json={"enabled": False},
    )
    assert camera_off.status_code == 200
    assert camera_off.json()["camera_enabled"] is False

    participants = client.get(f"/api/v1/meetings/{meeting_uuid}/participants")
    assert participants.status_code == 200
    guest = next(item for item in participants.json() if item["display_name"] == "Guest")
    assert guest["is_muted"] is True
    assert guest["camera_enabled"] is False


def test_dashboard_counts() -> None:
    instant = client.post(
        "/api/v1/meetings/create",
        json={"title": "Live now", "duration_minutes": 30, "host_name": "Host"},
    )
    assert instant.status_code == 201

    future = datetime.now(timezone.utc) + timedelta(days=2)
    scheduled = client.post(
        "/api/v1/meetings/schedule",
        json={
            "title": "Future sync",
            "duration_minutes": 45,
            "host_name": "Host",
            "scheduled_time": future.isoformat().replace("+00:00", "Z"),
        },
    )
    assert scheduled.status_code == 201

    dashboard = client.get("/api/v1/dashboard")
    assert dashboard.status_code == 200
    data = dashboard.json()
    assert data["total_meetings"] >= 2
    assert data["live_count"] >= 1
    assert data["upcoming_count"] >= 1

    ended = client.patch(f"/api/v1/meetings/{instant.json()['meeting_uuid']}/end")
    assert ended.status_code == 200

    refreshed = client.get("/api/v1/dashboard").json()
    assert refreshed["live_count"] == data["live_count"] - 1
    assert refreshed["completed_count"] >= 1

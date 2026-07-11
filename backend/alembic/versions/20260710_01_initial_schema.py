"""create meetings and participants tables"""
from alembic import op
import sqlalchemy as sa

revision = "20260710_01"
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table("meetings", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("meeting_uuid", sa.Uuid(), nullable=False), sa.Column("meeting_code", sa.String(11), nullable=False), sa.Column("title", sa.String(255), nullable=False), sa.Column("description", sa.Text()), sa.Column("invite_link", sa.String(512), nullable=False), sa.Column("meeting_password", sa.String(128)), sa.Column("scheduled_time", sa.DateTime(timezone=True), nullable=False), sa.Column("duration_minutes", sa.Integer(), nullable=False), sa.Column("status", sa.Enum("UPCOMING", "LIVE", "COMPLETED", "CANCELLED", name="meetingstatus"), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()))
    op.create_index("ix_meetings_meeting_uuid", "meetings", ["meeting_uuid"], unique=True)
    op.create_index("ix_meetings_meeting_code", "meetings", ["meeting_code"], unique=True)
    op.create_index("ix_meetings_scheduled_time", "meetings", ["scheduled_time"])
    op.create_table("participants", sa.Column("id", sa.Uuid(), primary_key=True), sa.Column("meeting_id", sa.Integer(), sa.ForeignKey("meetings.id", ondelete="CASCADE"), nullable=False), sa.Column("display_name", sa.String(100), nullable=False), sa.Column("is_host", sa.Boolean(), nullable=False), sa.Column("is_muted", sa.Boolean(), nullable=False), sa.Column("camera_enabled", sa.Boolean(), nullable=False), sa.Column("status", sa.Enum("JOINED", "LEFT", "REMOVED", name="participantstatus"), nullable=False), sa.Column("joined_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("left_at", sa.DateTime(timezone=True)), sa.UniqueConstraint("meeting_id", "display_name", name="uq_participant_name_per_meeting"))
    op.create_index("ix_participants_meeting_id", "participants", ["meeting_id"])

def downgrade() -> None:
    op.drop_table("participants")
    op.drop_table("meetings")

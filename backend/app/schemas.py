from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator, field_serializer


def _utc_z(dt: Optional[datetime]) -> Optional[str]:
    # DB stores naive UTC; always send ISO strings with a "Z" so browsers convert to local time.
    return dt.isoformat() + "Z" if dt else None


class InstantMeetingIn(BaseModel):
    title: Optional[str] = "My Meeting"


class ScheduleMeetingIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = None
    scheduled_start: datetime
    duration_minutes: int = Field(ge=5, le=1440)

    @field_validator("scheduled_start")
    @classmethod
    def to_naive_utc(cls, v: datetime) -> datetime:
        if v.tzinfo is not None:
            v = v.astimezone(timezone.utc).replace(tzinfo=None)
        return v


class JoinIn(BaseModel):
    display_name: str = Field(min_length=1, max_length=100)
    as_host: bool = False


class MuteIn(BaseModel):
    muted: bool


class MeetingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    meeting_code: str
    title: str
    description: Optional[str] = None
    type: str
    scheduled_start: Optional[datetime] = None
    duration_minutes: int
    passcode: Optional[str] = None
    status: str
    created_at: datetime
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    host_name: str = ""
    invite_link: str = ""

    @field_serializer("scheduled_start", "created_at", "started_at", "ended_at")
    def ser_dt(self, v: Optional[datetime]):
        return _utc_z(v)


class ParticipantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    display_name: str
    role: str
    is_muted: bool
    status: str

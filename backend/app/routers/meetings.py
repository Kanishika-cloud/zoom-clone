import os
import random
import re
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/meetings", tags=["meetings"])
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000").rstrip("/")
DEFAULT_USER_ID = 1  # assignment: a default user is always logged in


def parse_code(raw: str) -> str:
    """Accepts '123 4567 890', '123-4567-890' or a full invite link."""
    cleaned = raw.replace(" ", "").replace("-", "")
    found = re.findall(r"\d{9,11}", cleaned)
    if not found:
        raise HTTPException(400, "Invalid meeting ID or link")
    return found[-1]


def new_code(db: Session) -> str:
    while True:
        code = str(random.randint(10**9, 10**10 - 1))
        if not db.scalar(select(models.Meeting.id).where(models.Meeting.meeting_code == code)):
            return code


def to_out(m: models.Meeting) -> schemas.MeetingOut:
    out = schemas.MeetingOut.model_validate(m)
    out.host_name = m.host.name
    out.invite_link = f"{FRONTEND_URL}/j/{m.meeting_code}"
    return out


def get_meeting_or_404(db: Session, code: str) -> models.Meeting:
    m = db.scalar(select(models.Meeting).where(models.Meeting.meeting_code == parse_code(code)))
    if not m:
        raise HTTPException(404, "Meeting not found. Check the meeting ID and try again.")
    return m


def get_participant(db: Session, m: models.Meeting, pid: int) -> models.Participant:
    p = db.get(models.Participant, pid)
    if not p or p.meeting_id != m.id:
        raise HTTPException(404, "Participant not found")
    return p


@router.post("/instant", response_model=schemas.MeetingOut)
def create_instant(body: schemas.InstantMeetingIn, db: Session = Depends(get_db)):
    host = db.get(models.User, DEFAULT_USER_ID)
    m = models.Meeting(
        meeting_code=new_code(db), title=body.title or f"{host.name}'s Meeting",
        host_id=DEFAULT_USER_ID, type="instant", status="live",
        started_at=models.utcnow(), passcode=secrets.token_hex(3))
    db.add(m); db.commit(); db.refresh(m)
    return to_out(m)


@router.post("/schedule", response_model=schemas.MeetingOut)
def schedule(body: schemas.ScheduleMeetingIn, db: Session = Depends(get_db)):
    m = models.Meeting(
        meeting_code=new_code(db), title=body.title.strip(), description=body.description,
        host_id=DEFAULT_USER_ID, type="scheduled", status="scheduled",
        scheduled_start=body.scheduled_start, duration_minutes=body.duration_minutes,
        passcode=secrets.token_hex(3))
    db.add(m); db.commit(); db.refresh(m)
    return to_out(m)


@router.get("/upcoming", response_model=list[schemas.MeetingOut])
def upcoming(db: Session = Depends(get_db)):
    cutoff = models.utcnow() - timedelta(hours=1)
    rows = db.scalars(select(models.Meeting).where(
        models.Meeting.type == "scheduled",
        models.Meeting.status.in_(["scheduled", "live"]),
        models.Meeting.scheduled_start >= cutoff,
    ).order_by(models.Meeting.scheduled_start)).all()
    return [to_out(m) for m in rows]


@router.get("/recent", response_model=list[schemas.MeetingOut])
def recent(db: Session = Depends(get_db)):
    rows = db.scalars(select(models.Meeting).where(
        models.Meeting.status.in_(["live", "ended"]),
    ).order_by(models.Meeting.started_at.desc()).limit(10)).all()
    return [to_out(m) for m in rows]


@router.get("/{code}", response_model=schemas.MeetingOut)
def validate(code: str, db: Session = Depends(get_db)):
    m = get_meeting_or_404(db, code)
    if m.status == "ended":
        raise HTTPException(410, "This meeting has ended")
    return to_out(m)


@router.delete("/{code}")
def cancel(code: str, db: Session = Depends(get_db)):
    m = get_meeting_or_404(db, code)
    db.delete(m); db.commit()
    return {"ok": True}


@router.post("/{code}/join", response_model=schemas.ParticipantOut)
def join(code: str, body: schemas.JoinIn, db: Session = Depends(get_db)):
    m = get_meeting_or_404(db, code)
    if m.status == "ended":
        raise HTTPException(410, "This meeting has ended")
    if m.status == "scheduled":
        m.status, m.started_at = "live", models.utcnow()
    p = models.Participant(
        meeting_id=m.id, display_name=body.display_name.strip(),
        role="host" if body.as_host else "participant",
        user_id=DEFAULT_USER_ID if body.as_host else None)
    db.add(p); db.commit(); db.refresh(p)
    return p


@router.get("/{code}/participants", response_model=list[schemas.ParticipantOut])
def participants(code: str, db: Session = Depends(get_db)):
    m = get_meeting_or_404(db, code)
    if m.status == "ended":
        raise HTTPException(410, "This meeting has ended")
    return [p for p in m.participants if p.status == "joined"]


@router.post("/{code}/participants/{pid}/leave")
def leave(code: str, pid: int, db: Session = Depends(get_db)):
    p = get_participant(db, get_meeting_or_404(db, code), pid)
    p.status, p.left_at = "left", models.utcnow()
    db.commit()
    return {"ok": True}


@router.post("/{code}/participants/{pid}/mute")
def set_mute(code: str, pid: int, body: schemas.MuteIn, db: Session = Depends(get_db)):
    p = get_participant(db, get_meeting_or_404(db, code), pid)
    p.is_muted = body.muted
    db.commit()
    return {"ok": True}


@router.post("/{code}/end")
def end(code: str, db: Session = Depends(get_db)):
    m = get_meeting_or_404(db, code)
    m.status, m.ended_at = "ended", models.utcnow()
    for p in m.participants:
        if p.status == "joined":
            p.status, p.left_at = "left", m.ended_at
    db.commit()
    return {"ok": True}


# ---- Bonus: host controls ----
@router.post("/{code}/mute-all")
def mute_all(code: str, db: Session = Depends(get_db)):
    m = get_meeting_or_404(db, code)
    for p in m.participants:
        if p.status == "joined" and p.role != "host":
            p.is_muted = True
    db.commit()
    return {"ok": True}


@router.delete("/{code}/participants/{pid}")
def remove(code: str, pid: int, db: Session = Depends(get_db)):
    p = get_participant(db, get_meeting_or_404(db, code), pid)
    p.status, p.left_at = "removed", models.utcnow()
    db.commit()
    return {"ok": True}

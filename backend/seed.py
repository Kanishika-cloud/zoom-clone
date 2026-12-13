"""Seeds the default user plus sample upcoming and past meetings. Safe to re-run."""
from datetime import timedelta
from app.database import SessionLocal, Base, engine
from app import models
from app.routers.meetings import new_code


def seed() -> str:
    Base.metadata.create_all(engine)
    db = SessionLocal()
    try:
        if db.get(models.User, 1):
            return "Already seeded."
        db.add(models.User(id=1, name="Default User", email="user@example.com"))
        db.commit()
        now = models.utcnow()
        for title, days, hrs, dur in [
            ("Weekly Standup", 1, 10, 30), ("Project Kickoff", 2, 14, 60),
            ("Design Review", 3, 11, 45), ("1:1 with Manager", 4, 16, 30)]:
            db.add(models.Meeting(
                meeting_code=new_code(db), title=title, host_id=1, type="scheduled",
                status="scheduled", duration_minutes=dur, passcode="abc123",
                scheduled_start=(now + timedelta(days=days)).replace(hour=hrs, minute=0, second=0, microsecond=0),
                description=f"{title} discussion"))
        for title, days in [("Team Sync", 1), ("Client Demo", 2), ("Retrospective", 5)]:
            t = now - timedelta(days=days)
            db.add(models.Meeting(
                meeting_code=new_code(db), title=title, host_id=1, type="scheduled",
                status="ended", scheduled_start=t, started_at=t,
                ended_at=t + timedelta(minutes=45), duration_minutes=45, passcode="abc123"))
        db.commit()
        return "Seeded."
    finally:
        db.close()


if __name__ == "__main__":
    print(seed())

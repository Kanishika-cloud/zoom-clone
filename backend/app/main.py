import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import meetings

Base.metadata.create_all(engine)

app = FastAPI(title="Zoom Clone API")
origins = [o.strip().rstrip("/") for o in os.getenv("FRONTEND_URL", "http://localhost:3000").split(",")]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"])
app.include_router(meetings.router)


@app.on_event("startup")
def seed_on_startup():
    # Free hosting has ephemeral disks, so make sure the sample data exists on every boot.
    from seed import seed
    seed()


@app.get("/")
def health():
    return {"status": "ok"}

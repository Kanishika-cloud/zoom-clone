import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import meetings


# Create database tables
Base.metadata.create_all(engine)

app = FastAPI(title="Zoom Clone API")


# CORS Configuration
origins = [
    "http://localhost:3000",
    "https://zoom-clone-one-ebon.vercel.app"
]

extra_origins = os.getenv("FRONTEND_URL", "").split(",")

for origin in extra_origins:
    origin = origin.strip().rstrip("/")
    if origin and origin not in origins:
        origins.append(origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Register meeting routes
app.include_router(meetings.router)


@app.on_event("startup")
def seed_on_startup():
    # Free hosting has ephemeral disks, so make sure the sample data exists on every boot.
    from seed import seed
    seed()


@app.get("/")
def health():
    return {"status": "ok"}

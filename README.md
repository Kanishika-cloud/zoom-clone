# Zoom Clone (SDE Fullstack Assignment)

A Zoom-style video conferencing web app: dashboard, instant meetings, join by ID or link, scheduled meetings, and a meeting room with participant management and host controls.

## Tech stack
- **Frontend:** Next.js 14 (App Router, TypeScript), Tailwind CSS, lucide-react icons
- **Backend:** Python, FastAPI, SQLAlchemy 2
- **Database:** SQLite (file `backend/zoom.db`, created and seeded automatically)

## Run locally

**Backend** (http://localhost:8000, API docs at `/docs`)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python seed.py                                      # optional: also runs on server startup
uvicorn app.main:app --reload
```

**Frontend** (http://localhost:3000)
```bash
cd frontend
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

## Features
- **Dashboard:** sidebar, top nav with profile/settings placeholders, New Meeting / Join / Schedule tiles, Upcoming and Recent meetings tabs, live clock.
- **Instant meeting:** generates a unique 10-digit Meeting ID, passcode and invite link, then opens the room as host.
- **Join:** by Meeting ID (spaces/dashes allowed) or full invite link. The meeting is validated, and a display name is required. Invite links (`/j/<id>`) open a name-entry page.
- **Schedule:** topic, description, date, time, duration. Stored in the DB, link auto-generated, appears under Upcoming. Meetings can be started, copied as an invitation, or deleted.
- **Meeting room:** your own camera/mic via `getUserMedia`, participant grid, mute/video toggles, meeting info, invite copy, timer, leave / end for all.
- **Host controls (bonus):** mute all, mute or remove an individual participant. Participants see changes within ~3 seconds (polling). Removed users are sent out, and an ended meeting closes for everyone.

## Database schema
```
users (id, name, email, avatar_color)
meetings (id, meeting_code UNIQUE, title, description, host_id -> users.id, type, scheduled_start,
          duration_minutes, passcode, status, created_at, started_at, ended_at)
participants (id, meeting_id -> meetings.id, user_id -> users.id NULL, display_name, role,
              is_muted, status, joined_at, left_at)
```
- A user hosts many meetings; a meeting has many participants (cascade delete).
- `participants.user_id` is nullable so guests can join without an account.
- `type`: instant | scheduled. `status`: scheduled | live | ended. Participant `status`: joined | left | removed.
- All datetimes are stored as UTC and returned with a `Z` suffix, so the browser shows local time.

## API (prefix `/api/meetings`)
| Method | Path | Purpose |
|---|---|---|
| POST | `/instant` | create and start an instant meeting |
| POST | `/schedule` | schedule a meeting |
| GET | `/upcoming`, `/recent` | dashboard lists |
| GET | `/{code}` | validate a meeting (ID or link). 404 not found, 410 ended |
| DELETE | `/{code}` | delete a meeting |
| POST | `/{code}/join` | join as guest or host |
| GET | `/{code}/participants` | current participants |
| POST | `/{code}/participants/{id}/leave` | leave |
| POST | `/{code}/participants/{id}/mute` | set one participant's mute state |
| DELETE | `/{code}/participants/{id}` | host removes a participant |
| POST | `/{code}/mute-all`, `/{code}/end` | host controls |

## Assumptions
- No login: user #1 ("Default User") is always signed in and hosts every meeting. Host permissions are not checked server-side, which is acceptable without auth but would need tokens in a real product.
- Real-time sync uses 3-second polling, not WebSockets.
- Only your own camera is shown. Other participants appear as avatar tiles because multi-user audio/video would need WebRTC plus a signalling server, which the assignment doesn't require. To test multi-user flows, open the invite link in a second tab or private window.
- Zoom's logo and exact brand assets are not used. The look is recreated with Zoom's blue (#0B5CFF), orange New Meeting tile and dark meeting room.
- The SQLite file is ephemeral on free hosts such as Render, so the app reseeds sample data on each boot.

## Deployment
- **Backend (Render):** new Web Service, root dir `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `FRONTEND_URL` to your Vercel URL.
- **Frontend (Vercel):** import the repo, root dir `frontend`, set `NEXT_PUBLIC_API_URL` to the Render URL.
- Camera access needs HTTPS, which both hosts provide.

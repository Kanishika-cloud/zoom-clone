# Zoom Clone – Video Conferencing Application

A full-stack video conferencing web application inspired by Zoom, built using **Next.js, React.js, FastAPI, and WebRTC**. The application allows users to create instant meetings, schedule future meetings, join meetings through invitation links, and manage meeting participants.

## 🚀 Live Demo

- **Frontend:** https://zoom-clone-one-ebon.vercel.app
- **Backend API:** https://zoom-clone-9hm7.onrender.com
- **API Documentation:** https://zoom-clone-9hm7.onrender.com/docs

## ✨ Features

- **Instant Meetings:** Create meetings instantly.
- **Schedule Meetings:** Schedule meetings for a future date and time.
- **Join Meetings:** Join meetings using a meeting code or invitation link.
- **Video and Audio:** Control camera and microphone during meetings.
- **Screen Sharing:** Share your screen with other participants.
- **Participant Management:** View participants and manage meeting controls.
- **Meeting Controls:** Mute, unmute, and end meetings.
- **Dashboard:** View upcoming and recent meetings.
- **Calendar:** View scheduled meetings.
- **Notifications:** Access meeting-related notifications.
- **Responsive Interface:** Navigate the application through a responsive dashboard.

## 🛠️ Technologies Used

### Frontend
- Next.js 15
- React.js
- TypeScript
- Tailwind CSS
- Lucide React

### Backend
- Python
- FastAPI
- Uvicorn
- REST APIs

### Real-Time Communication
- WebRTC
- STUN Servers

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- GitHub – Source code management

## 📁 Project Structure

```text
zoom-clone/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
└── backend/
    ├── app/
    │   ├── main.py
    │   ├── database.py
    │   ├── models.py
    │   ├── schemas.py
    │   └── routers/
    └── ...
```

## ⚙️ Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Python
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Kanishika-cloud/zoom-clone.git
cd zoom-clone
```

### 2. Start the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install the backend dependencies using the project's requirements file:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create your local environment file from `.env.example`, if provided:

```powershell
Copy-Item .env.example .env.local
```

Configure the frontend API URL in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

## 🔌 API Overview

The FastAPI backend provides endpoints for:

- Creating instant meetings
- Scheduling meetings
- Fetching upcoming and recent meetings
- Joining meetings
- Fetching participants
- Managing participant mute and leave actions
- Ending meetings
- Muting all participants
- Cancelling meetings

Interactive API documentation is available at `/docs`.

## ☁️ Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render

The frontend communicates with the deployed backend through the configured API URL. CORS is configured to allow requests from the deployed frontend.

## 🔮 Future Improvements

- Persistent user authentication
- Real-time team chat
- Functional phone calling
- Persistent notification preferences
- Enhanced participant management

## 👩‍💻 Author

Developed as a full-stack video conferencing project using Next.js, React.js, Python, FastAPI, and WebRTC.

**GitHub:** https://github.com/Kanishika-cloud

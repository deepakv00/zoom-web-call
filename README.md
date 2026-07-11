# Zoom Clone - SDE Full-Stack Submission

A fully functional, modern video conferencing platform clone of Zoom. This project integrates a responsive Next.js frontend with a Python FastAPI backend and a persistent SQLite database.

---

## 🚀 Features Implemented

### Frontend (Next.js)
* **Dashboard**: Displays active statistics (Total Meetings, Live Meetings, Completed Meetings, Upcoming Meetings) populated directly from the backend database, along with lists of upcoming and recent meetings.
* **Instant Meetings**: Create and start a meeting immediately with a unique, automatically generated Meeting ID and room code.
* **Schedule Meetings**: Schedule a meeting for a future date, time, and duration. Scheduled meetings are persistently stored in the database and visible in the upcoming meetings list.
* **Join Meetings**: Enter a room code and specify a display name to join any active meeting.
* **Meeting Room**: Contains a participant grid, a dynamic toolbar for microphone/camera controls, and a participant sidebar.
* **Profile Management**: Update your name, email, phone number, location, and bio. Changes are stored locally in the browser (`localStorage`) and synchronize across the app.
* **Settings**: Configure notification preferences, privacy options, and choose default audio/video devices (state persists in the browser).
* **Responsive Design & Dark Mode**: Professional UI that is fully mobile-responsive and supports automatic and manual dark theme toggling.

### Backend (FastAPI & SQLite)
* **REST API**: Completed CRUD operations for meetings, statistics, and participant states.
* **Database Persistency**: Schema designed and handled using SQLite through SQLAlchemy 2.x ORM.
* **Auto-Seeding**: The backend database automatically seeds mock data on startup if empty.
* **Real-time State Synchronization**: The frontend meeting page polls the backend every 3 seconds to keep participant lists, host flags, microphone status, and camera status synchronized dynamically.
* **Host Controls (Bonus)**: Hosts are granted exclusive controls in the sidebar to mute/unmute other participants, disable their cameras, or remove them from the meeting room. Kicked participants are immediately redirected back to the dashboard with an alert.

---

## 🛠️ Tech Stack

* **Frontend**: Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, Zustand, Framer Motion, Lucide Icons.
* **Backend**: Python 3.9+, FastAPI, SQLAlchemy 2.0, Uvicorn, Pydantic, Alembic.
* **Database**: SQLite (saved in `backend/data/zoom.db`).

---

## 📁 Project Structure

```
├── app/                          # Next.js App Router Pages
│   ├── page.tsx                  # Dashboard Home Page
│   ├── join/page.tsx             # Join Meeting Screen (Display Name + Room ID inputs)
│   ├── instant-meeting/page.tsx  # Create Instant Meeting Page
│   ├── schedule/page.tsx         # Schedule Meeting Form
│   ├── meeting/[id]/page.tsx     # Meeting Room (with polling & host controls)
│   ├── profile/page.tsx          # Profile details page
│   └── settings/page.tsx         # Settings preferences page
├── components/                   # Shared UI Components
│   ├── navbar.tsx                # Sticky navbar with Theme toggle
│   ├── sidebar.tsx               # Collapsible navigation drawer
│   ├── meeting-card.tsx          # Scheduled/Recent meeting card UI
│   ├── participant-card.tsx      # Video tile with audio/video store-bindings
│   └── meeting-toolbar.tsx       # Meeting controls (Mute, Camera, Leave)
├── lib/                          # State & Utility Library
│   ├── store.ts                  # Zustand state store with localStorage caching
│   ├── api.ts                    # API wrapper endpoints pointing to 127.0.0.1:8000
│   └── mock-data.ts              # Seeding templates
└── backend/                      # Python FastAPI application
    ├── app/
    │   ├── api/v1/               # Dashboard, meeting, and participant API routes
    │   ├── core/                 # Config (CORS setup) and Database settings
    │   ├── models/               # SQLAlchemy Models (Meeting, Participant)
    │   ├── schemas/              # Pydantic Schemas (Request/Response validation)
    │   └── services/             # Core service logic and seeding service
    └── tests/                    # Backend Pytest test suites
```

---

## 🚀 Running Locally

### 1. Start the Backend Server

```bash
cd backend
# Create and activate virtual environment
python -m venv .venv
# Windows:
.\.venv\Scripts\Activate.ps1
# Mac/Linux:
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Run the backend
python -m uvicorn app.main:app --reload --port 8000
```
The backend API documentation will be available at `http://127.0.0.1:8000/docs`.

### 2. Start the Frontend Server

Ensure you are in the root directory:
```bash
# Install dependencies
pnpm install # or npm install

# Start the dev server
pnpm dev # or npm run dev
```

Visit the application at: **[http://localhost:3000](http://localhost:3000)** (or [http://127.0.0.1:3000](http://127.0.0.1:3000)).

---

## 🧪 Testing

To run the backend test suite, navigate to the `backend/` directory and execute:
```bash
.\.venv\Scripts\python.exe -m pytest -v
```
*(All 5 test modules are fully integrated and verified passing.)*

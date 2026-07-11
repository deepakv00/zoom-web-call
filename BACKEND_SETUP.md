# Backend Setup Guide - FastAPI + SQLite

This guide helps you set up the Python FastAPI backend for the Zoom Clone application.

## Prerequisites

- Python 3.9+
- pip or poetry
- SQLite3
- Virtual environment

## Step 1: Project Setup

```bash
# Create backend directory
mkdir zoom-backend
cd zoom-backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate

# Upgrade pip
pip install --upgrade pip
```

## Step 2: Install Dependencies

```bash
pip install fastapi uvicorn sqlalchemy sqlite3 pydantic python-cors python-multipart
```

Or create a `requirements.txt`:

```
fastapi==0.104.1
uvicorn==0.24.0
sqlalchemy==2.0.23
pydantic==2.5.0
python-cors==4.0.0
python-multipart==0.0.6
```

Then install:
```bash
pip install -r requirements.txt
```

## Step 3: Database Setup

Create `database.py`:

```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///./zoom.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

Create `models.py`:

```python
from sqlalchemy import Column, Integer, String, DateTime, BigInteger, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    meetings = relationship("Meeting", back_populates="host")

class Meeting(Base):
    __tablename__ = "meetings"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    type = Column(String)  # instant or scheduled
    start_time = Column(BigInteger)
    duration = Column(Integer, nullable=True)
    room_id = Column(String, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    host = relationship("User", back_populates="meetings")
    participants = relationship("Participant", back_populates="meeting")

class Participant(Base):
    __tablename__ = "participants"
    
    id = Column(String, primary_key=True, index=True)
    meeting_id = Column(String, ForeignKey("meetings.id"))
    user_id = Column(Integer, nullable=True)
    name = Column(String)
    avatar_url = Column(String, nullable=True)
    joined_at = Column(BigInteger)
    
    meeting = relationship("Meeting", back_populates="participants")
```

Create `schemas.py`:

```python
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class UserCreate(BaseModel):
    email: str
    name: str
    avatar_url: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    avatar_url: Optional[str]
    
    class Config:
        from_attributes = True

class ParticipantResponse(BaseModel):
    id: str
    name: str
    avatar_url: Optional[str]
    joined_at: int
    
    class Config:
        from_attributes = True

class MeetingCreate(BaseModel):
    title: str
    type: str
    duration: Optional[int] = None

class MeetingResponse(BaseModel):
    id: str
    title: str
    type: str
    start_time: int
    duration: Optional[int]
    room_id: str
    participants: List[ParticipantResponse]
    
    class Config:
        from_attributes = True
```

## Step 4: Main Application

Create `main.py`:

```python
from fastapi import FastAPI, Depends, HTTPException
from fastapi.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, get_db, Base
import models
import schemas
from uuid import uuid4
import time

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Zoom Clone API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check
@app.get("/api/health")
def health_check():
    return {"status": "ok"}

# Auth endpoints
@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = models.User(**user.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/auth/login")
def login(email: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"user": user, "token": "dummy-token"}

# Meetings endpoints
@app.get("/api/meetings", response_model=list[schemas.MeetingResponse])
def get_meetings(user_id: int, db: Session = Depends(get_db)):
    meetings = db.query(models.Meeting).filter(models.Meeting.user_id == user_id).all()
    return meetings

@app.post("/api/meetings", response_model=schemas.MeetingResponse)
def create_meeting(meeting: schemas.MeetingCreate, user_id: int, db: Session = Depends(get_db)):
    db_meeting = models.Meeting(
        id=str(uuid4()),
        user_id=user_id,
        title=meeting.title,
        type=meeting.type,
        start_time=int(time.time() * 1000),
        duration=meeting.duration,
        room_id=str(uuid4())
    )
    db.add(db_meeting)
    db.commit()
    db.refresh(db_meeting)
    return db_meeting

@app.get("/api/meetings/{meeting_id}", response_model=schemas.MeetingResponse)
def get_meeting(meeting_id: str, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting

@app.post("/api/meetings/{meeting_id}/join")
def join_meeting(meeting_id: str, name: str, avatar_url: str = None, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    participant = models.Participant(
        id=str(uuid4()),
        meeting_id=meeting_id,
        name=name,
        avatar_url=avatar_url,
        joined_at=int(time.time() * 1000)
    )
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return {"participant": participant}

@app.post("/api/meetings/{meeting_id}/end")
def end_meeting(meeting_id: str, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    db.delete(meeting)
    db.commit()
    return {"status": "meeting ended"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

## Step 5: Run the Server

```bash
python main.py
```

Or with auto-reload:

```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

API docs available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Step 6: Connect Frontend to Backend

Update the frontend store to call backend APIs instead of using mock data.

In `lib/store.ts`, replace mock data with API calls:

```typescript
export const apiCall = async (endpoint: string, method = 'GET', data = null) => {
  const url = `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`
  const options: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' }
  }
  
  if (data) options.body = JSON.stringify(data)
  
  const response = await fetch(url, options)
  return response.json()
}
```

## Step 7: Deployment

### Using Railway

1. Push to GitHub
2. Connect Railway to GitHub
3. Set environment variables
4. Deploy

### Using Render

1. Create Render account
2. New Web Service from GitHub
3. Configure environment
4. Deploy

### Using Heroku

```bash
heroku create your-app-name
git push heroku main
```

## Environment Variables

Create `.env.local`:

```
DATABASE_URL=sqlite:///./zoom.db
API_URL=http://localhost:8000
CORS_ORIGINS=http://localhost:3000
```

## Next Steps

1. Add authentication (JWT)
2. Implement WebSocket for real-time updates
3. Add video streaming with Jitsi or Daily.co
4. Implement recording functionality
5. Add payment integration
6. Set up monitoring and logging

For production:
- Use PostgreSQL instead of SQLite
- Add Redis for caching
- Implement proper error handling
- Add API rate limiting
- Set up automated backups
- Configure CI/CD pipelines

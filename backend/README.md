# Zoom Clone Backend

FastAPI backend using SQLite through SQLAlchemy 2.x. The database is created at `data/zoom.db` on first start.

## Run

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:8000/docs` for Swagger UI. Copy `.env.example` to `.env` to override the database location or allowed frontend origin.

The frontend is intentionally unchanged. Its future API base URL should be `http://localhost:8000/api/v1`.

Run the backend verification suite with `pytest -q`.

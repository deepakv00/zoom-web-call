from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.v1 import dashboard_routes, meeting_routes, participant_routes
from app.core.config import get_settings
from app.core.database import Base, engine
from app.core.exceptions import DomainError
from app.core.database import SessionLocal
from app.models import Meeting, Participant  # registers metadata
from app.services.seed_service import seed_if_empty

settings = get_settings()
app = FastAPI(title="Zoom Clone API", version="1.0.0", description="Meeting management API backed by SQLite.")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
def create_tables() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_if_empty(db)

@app.exception_handler(DomainError)
async def domain_error_handler(_: Request, exc: DomainError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})

@app.get("/api/health", tags=["health"])
def health() -> dict[str, str]: return {"status": "ok"}

app.include_router(dashboard_routes.router, prefix="/api/v1")
app.include_router(meeting_routes.router, prefix="/api/v1")
app.include_router(participant_routes.router, prefix="/api/v1")

"""Dashboard statistics."""
from fastapi import APIRouter

from app.database import repository
from app.schemas.dashboard import DashboardStats

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def dashboard_stats():
    return repository.stats()

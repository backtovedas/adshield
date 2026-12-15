"""Sample advertisement library."""
from fastapi import APIRouter

from app.database import repository
from app.schemas.dashboard import Sample

router = APIRouter(prefix="/api/samples", tags=["samples"])


@router.get("", response_model=list[Sample])
def samples():
    return repository.list_samples()

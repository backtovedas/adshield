"""Health check, also used by the UI to show whether AI is switched on."""
from fastapi import APIRouter

from app.engines.rules import RULES
from app.services import ai

router = APIRouter(prefix="/api", tags=["system"])


@router.get("/health")
def health():
    provider = ai.get_ai_provider()
    return {
        "status": "ok",
        "rules": len(RULES),
        "ai": {"available": provider is not None,
               "provider": provider.name if provider else None,
               "model": provider.model if provider else None},
    }

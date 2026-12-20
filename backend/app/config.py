"""Settings come from environment variables (optionally from backend/.env)."""
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BACKEND_DIR.parent / "frontend" / "dist"

load_dotenv(BACKEND_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str
    gemini_model: str
    ai_provider: str
    ai_timeout: float
    database_path: Path
    max_upload_bytes: int
    cors_origins: tuple[str, ...]


@lru_cache
def get_settings() -> Settings:
    database = Path(os.getenv("DATABASE_PATH", "data/adshield.db"))
    if not database.is_absolute():
        database = BACKEND_DIR / database
    origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    return Settings(
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip(),
        ai_provider=os.getenv("AI_PROVIDER", "gemini").strip().lower(),
        ai_timeout=float(os.getenv("AI_TIMEOUT_SECONDS", "20")),
        database_path=database,
        max_upload_bytes=int(float(os.getenv("MAX_UPLOAD_MB", "8")) * 1024 * 1024),
        cors_origins=tuple(o.strip() for o in origins.split(",") if o.strip()),
    )

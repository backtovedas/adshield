"""SQLite connection and schema."""
import sqlite3
from contextlib import contextmanager

from app.config import get_settings
from app.data.samples import SAMPLES

SCHEMA = """
CREATE TABLE IF NOT EXISTS audits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    source_type TEXT NOT NULL,
    title TEXT NOT NULL,
    trust_score INTEGER NOT NULL,
    risk_level TEXT NOT NULL,
    price_score INTEGER NOT NULL,
    urgency_score INTEGER NOT NULL,
    quality_score INTEGER NOT NULL,
    price_issues INTEGER NOT NULL,
    urgency_issues INTEGER NOT NULL,
    quality_issues INTEGER NOT NULL,
    findings_count INTEGER NOT NULL,
    ai_used INTEGER NOT NULL,
    image_file TEXT,
    result_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS samples (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    expected_risk TEXT NOT NULL,
    text TEXT NOT NULL
);
"""


@contextmanager
def connect():
    """A connection that commits on success and is always closed."""
    connection = sqlite3.connect(get_settings().database_path, timeout=10)
    connection.row_factory = sqlite3.Row
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def init_db() -> None:
    get_settings().database_path.parent.mkdir(parents=True, exist_ok=True)
    with connect() as db:
        db.executescript(SCHEMA)
        db.execute("DELETE FROM samples")
        db.executemany(
            "INSERT INTO samples (id, title, category, description, expected_risk, text) "
            "VALUES (:id, :title, :category, :description, :expected_risk, :text)", SAMPLES)

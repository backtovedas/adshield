"""Tests use a throw-away database and never call a real AI service."""
import os
import tempfile

_workdir = tempfile.mkdtemp(prefix="adshield-test-")
os.environ["DATABASE_PATH"] = os.path.join(_workdir, "test.db")
os.environ["GEMINI_API_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client

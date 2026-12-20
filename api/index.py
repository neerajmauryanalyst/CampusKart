"""Vercel ASGI entry point. The client and API share one HTTPS origin."""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
os.environ["APP_ENV"] = "production"

from app.main import app as app  # noqa: E402

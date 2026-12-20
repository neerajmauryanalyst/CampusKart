from io import BytesIO
from pathlib import Path
from unittest.mock import patch

from app.ai.writer import describe
from app.core.config import cfg
from app.schemas.contracts import Draft
from app.services.photos import store


def test_gemini(monkeypatch):
    monkeypatch.setattr(cfg, "gemini_api_key", "test")
    draft = Draft(title="Study lamp", category="Hostel", condition="Good")
    with patch("google.genai.Client") as sdk:
        generate = sdk.return_value.__enter__.return_value.models.generate_content
        generate.return_value.text = "A study lamp in good condition."
        assert describe(draft)["source"] == "Gemini"
        assert generate.call_args.kwargs["contents"] == draft.model_dump_json()
        generate.side_effect = TimeoutError()
        assert describe(draft)["source"].startswith("Template")


def test_cloudinary(monkeypatch):
    monkeypatch.setattr(cfg, "cloudinary_url", "cloudinary://key:secret@demo")
    with patch("cloudinary.uploader.upload") as upload:
        url = "https://res.cloudinary.com/demo/photo.jpg"
        upload.return_value = {"secure_url": url}
        assert store(BytesIO(Path("../frontend/public/4.jpg").read_bytes())) == url
        assert upload.call_args.kwargs["cloud_name"] == "demo"
        assert upload.call_args.args[0].startswith(b"\xff\xd8")

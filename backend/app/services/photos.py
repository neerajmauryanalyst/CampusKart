from io import BytesIO
from pathlib import Path
from urllib.parse import urlparse
from uuid import uuid4

from fastapi import HTTPException
from PIL import Image, ImageOps

from app.core.config import cfg, secure

folder = Path("uploads")
if not secure:
    folder.mkdir(exist_ok=True)


def store(file):
    raw = file.read(4_000_001)
    if len(raw) > 4_000_000:
        raise HTTPException(413, "Photo exceeds 4 MB")
    try:
        with Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as img:
            if img.width * img.height > 20000000:
                raise ValueError()
            img.thumbnail((1400, 1400))
            buf = BytesIO()
            ImageOps.exif_transpose(img).convert("RGB").save(buf, "JPEG", quality=87)
    except (ValueError, OSError, Image.DecompressionBombError):
        raise HTTPException(
            422, "Choose a valid JPEG, PNG or WebP under 20 megapixels"
        ) from None
    if cfg.cloudinary_url:
        import cloudinary.uploader
        from cloudinary.exceptions import Error
        from urllib3.exceptions import HTTPError

        url = urlparse(cfg.cloudinary_url)
        try:
            return cloudinary.uploader.upload(
                buf.getvalue(),
                folder="campuskart",
                cloud_name=url.hostname,
                api_key=url.username,
                api_secret=url.password,
                timeout=15,
            )["secure_url"]
        except (Error, HTTPError, KeyError, OSError, ValueError):
            raise HTTPException(502, "Image storage unavailable") from None
    path = folder / (uuid4().hex + ".jpg")
    path.write_bytes(buf.getvalue())
    return "/api/" + path.as_posix()

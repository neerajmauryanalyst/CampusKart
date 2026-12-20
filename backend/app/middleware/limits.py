from collections import defaultdict, deque
from time import monotonic

from fastapi.responses import JSONResponse

hits = defaultdict(deque)


async def guard(request, call_next):
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        if request.headers.get("x-campus") != "1":
            return JSONResponse({"detail": "Missing request header"}, 403)
        if int(request.headers.get("content-length", "0")) > 6000000:
            return JSONResponse({"detail": "Upload too large"}, 413)
        group = (
            request.url.path.split("/")[2]
            if request.url.path.startswith("/api/")
            else "other"
        )
        bucket = hits[request.client.host if request.client else "", group]
        t = monotonic()
        while bucket and bucket[0] < t - 60:
            bucket.popleft()
        if len(bucket) >= (12 if group == "draft" else 40):
            return JSONResponse({"detail": "Please wait a minute and try again"}, 429)
        bucket.append(t)
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "same-origin"
    return response

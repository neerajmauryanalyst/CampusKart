from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api import auth, market
from app.core.config import cfg, secure
from app.database.demo import seed
from app.database.session import database, engine
from app.middleware.limits import guard
from app.services.photos import folder


@asynccontextmanager
async def lifespan(app):
    if cfg.seed_demo:
        with Session(engine) as db:
            seed(db)
    yield
    engine.dispose()


app = FastAPI(title="CampusKart", lifespan=lifespan)
app.middleware("http")(guard)
for module in (auth, market):
    app.include_router(module.router, prefix="/api")
if not secure:
    app.mount("/api/uploads", StaticFiles(directory=folder))


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/ready")
def ready(db=Depends(database)):
    try:
        for table in ("users", "sessions", "listings", "favorites", "messages"):
            db.execute(text(f"SELECT 1 FROM {table} WHERE 1=0"))
    except SQLAlchemyError:
        raise HTTPException(503, "Database unavailable or migration missing") from None
    return {"ok": True}

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.api import auth, market
from app.core.config import cfg, secure
from app.database.demo import seed
from app.database.session import engine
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

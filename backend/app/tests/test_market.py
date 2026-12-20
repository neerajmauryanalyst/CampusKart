import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.core.config import cfg
from app.database.session import database
from app.main import app
from app.models.entities import Base
from app.services import photos


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(cfg, "seed_demo", False)
    engine = create_engine(f"sqlite:///{tmp_path}/test.db")
    Base.metadata.create_all(engine)

    def override():
        with Session(engine, expire_on_commit=False) as db:
            yield db

    app.dependency_overrides[database] = override
    for k in ("cloudinary_url", "gemini_api_key", "campus_domain"):
        monkeypatch.setattr(cfg, k, "")
    monkeypatch.setattr(photos, "folder", tmp_path)
    with TestClient(app, headers={"X-Campus": "1"}) as c:
        yield c
    app.dependency_overrides.clear()
    engine.dispose()


def register(c, name):
    r = c.post(
        "/api/auth/register",
        json={
            "name": name,
            "email": name + "@example.org",
            "password": "example passphrase",
        },
    )
    assert r.status_code == 201, r.text
    return {"Authorization": "Bearer " + r.json()["token"]}


def test_rotation_and_replay(client):
    c = client
    old = register(c, "seller")
    stolen = c.cookies["refresh"]
    r = c.post("/api/auth/refresh")
    new = {"Authorization": "Bearer " + r.json()["token"]}
    assert c.get("/api/mine", headers=old).status_code == 401
    assert c.get("/api/mine", headers=new).status_code == 200
    c.cookies.clear()
    c.cookies.set("refresh", stolen)
    assert c.post("/api/auth/refresh").status_code == 401
    assert c.get("/api/mine", headers=new).status_code == 401


def test_sale(client):
    c = client
    seller = register(c, "seller")
    buyer = register(c, "buyer")
    other = register(c, "other")
    data = {
        "title": "Study lamp",
        "price": 300,
        "category": "Hostel",
        "condition": "Good",
        "location": "Library",
    }
    assert (
        c.post("/api/draft", json=data, headers=seller)
        .json()["source"]
        .startswith("Template")
    )

    def post(raw):
        return c.post(
            "/api/items",
            data={"data": json.dumps(data)},
            files={"photo": ("a.jpg", raw)},
            headers=seller,
        )

    assert post(b"broken").status_code == 422
    result = post(Path("../frontend/public/0.jpg").read_bytes())
    assert result.status_code == 201, result.text
    assert "password" not in result.text
    assert c.put("/api/saved/1?active=true", headers=buyer).is_success
    assert len(c.get("/api/saved", headers=buyer).json()) == 1
    for h, target in [(buyer, 1), (seller, 2)]:
        assert c.post(
            "/api/items/1/messages",
            headers=h,
            json={"recipient": target, "body": "hello"},
        ).is_success
    assert len(c.get("/api/messages", headers=seller).json()) == 2
    assert not c.get("/api/messages", headers=other).json()
    assert (
        c.post(
            "/api/items/1/messages",
            headers=other,
            json={"recipient": 2, "body": "hello"},
        ).status_code
        == 403
    )
    assert c.patch("/api/items/1?action=sold", headers=buyer).status_code == 403
    assert c.patch("/api/items/1?action=sold", headers=seller).is_success
    assert not c.get("/api/items").json()
    assert c.post("/api/auth/logout").is_success
    assert c.get("/api/mine", headers=other).status_code == 401

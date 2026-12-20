import hashlib
import secrets

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from fastapi.security import HTTPBearer
from sqlalchemy import delete, select, update
from sqlalchemy.exc import IntegrityError

from app.core.config import cfg, secret, secure
from app.database.session import database
from app.models.entities import SessionToken as Token
from app.models.entities import User, now
from app.schemas.contracts import Login, Register

router = APIRouter(prefix="/auth")
hasher = PasswordHasher()
dummy = hasher.hash(secrets.token_urlsafe())
bearer = HTTPBearer(auto_error=False)


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def current(credentials=Depends(bearer), db=Depends(database)):
    try:
        claims = jwt.decode(
            credentials.credentials if credentials else "",
            secret,
            algorithms=["HS256"],
            options={"require": ["exp", "sub", "sid"]},
        )
        session = db.get(Token, claims["sid"])
        if (
            session
            and not session.used
            and session.expires > now()
            and str(session.user_id) == claims["sub"]
        ):
            return db.get(User, session.user_id)
    except jwt.InvalidTokenError:
        pass
    raise HTTPException(401, "Please sign in again")


def issue(user, db, response, family=None):
    raw = secrets.token_urlsafe(48)
    sid = digest(raw)
    ttl = 604800
    db.add(
        Token(
            digest=sid,
            family=family or secrets.token_hex(24),
            expires=now() + ttl,
            user_id=user.id,
        )
    )
    db.commit()
    response.set_cookie(
        "refresh",
        raw,
        httponly=True,
        secure=secure,
        samesite="strict",
        path="/api/auth",
        max_age=ttl,
    )
    response.headers["Cache-Control"] = "no-store"
    return {
        "token": jwt.encode(
            {"sub": str(user.id), "sid": sid, "exp": now() + 900},
            secret,
            algorithm="HS256",
        ),
        "user": {"id": user.id, "name": user.name, "admin": user.admin},
    }


@router.post("/register", status_code=201)
def register(data: Register, response: Response, db=Depends(database)):
    email = data.email.lower()
    if cfg.campus_domain and email.split("@")[-1] != cfg.campus_domain.lower():
        raise HTTPException(422, "Use your campus email")
    user = User(
        email=email, name=data.name.strip(), password=hasher.hash(data.password)
    )
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        raise HTTPException(409, "Email already in use") from None
    return issue(user, db, response)


@router.post("/login")
def login(data: Login, response: Response, db=Depends(database)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    try:
        hasher.verify(user.password if user else dummy, data.password)
    except VerificationError:
        raise HTTPException(401, "Incorrect email or password") from None
    if not user:
        raise HTTPException(401, "Incorrect email or password")
    return issue(user, db, response)


@router.post("/refresh")
def rotate(response: Response, refresh: str = Cookie(""), db=Depends(database)):
    key = digest(refresh)
    result = db.execute(
        update(Token)
        .where(Token.digest == key, Token.used.is_(False), Token.expires > now())
        .values(used=True)
    )
    row = db.get(Token, key)
    if row and result.rowcount == 1:
        return issue(db.get(User, row.user_id), db, response, row.family)
    if row:
        db.execute(delete(Token).where(Token.family == row.family))
        db.commit()
    raise HTTPException(401, "Please sign in again")


@router.post("/logout")
def logout(response: Response, refresh: str = Cookie(""), db=Depends(database)):
    row = db.get(Token, digest(refresh))
    if row:
        db.execute(delete(Token).where(Token.family == row.family))
        db.commit()
    response.delete_cookie(
        "refresh", path="/api/auth", secure=secure, httponly=True, samesite="strict"
    )
    return {"ok": True}

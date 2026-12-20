from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile
from pydantic import ValidationError
from sqlalchemy import select

from app.ai.writer import describe
from app.api.auth import current
from app.database.session import database
from app.models.entities import Favorite, Listing, Message
from app.repositories.catalog import catalog, inbox
from app.schemas.contracts import Draft, Item, Note, Product
from app.services.photos import store

router = APIRouter()


def lookup(db, key):
    row = db.get(Listing, key)
    if not row or row.status == "removed":
        raise HTTPException(404, "Listing unavailable")
    return row


@router.get("/items", response_model=list[Item])
def items(db=Depends(database)):
    return catalog(db)


@router.get("/mine", response_model=list[Item])
def mine(user=Depends(current), db=Depends(database)):
    return catalog(db, owner=user.id)


@router.get("/saved", response_model=list[Item])
def saved(user=Depends(current), db=Depends(database)):
    return catalog(db, saved=user.id)


@router.get("/items/{key}", response_model=Item)
def detail(key: int, db=Depends(database)):
    return lookup(db, key)


@router.post("/items", response_model=Item, status_code=201)
def create(
    photo: UploadFile, data: str = Form(), user=Depends(current), db=Depends(database)
):
    try:
        product = Product.model_validate_json(data)
    except ValidationError as e:
        raise HTTPException(422, e.errors()[0]["msg"]) from None
    row = Listing(**product.model_dump(), owner_id=user.id, photo=store(photo.file))
    db.add(row)
    db.commit()
    return row


@router.patch("/items/{key}", response_model=Item)
def change(key: int, action: str, user=Depends(current), db=Depends(database)):
    row = lookup(db, key)
    if row.owner_id != user.id and not (user.admin and action == "removed"):
        raise HTTPException(403, "Only the seller can do that")
    if action not in ("sold", "available", "removed"):
        raise HTTPException(422, "Unknown action")
    row.status = action
    db.commit()
    return row


@router.put("/saved/{key}")
def save(key: int, active: bool, user=Depends(current), db=Depends(database)):
    lookup(db, key)
    record = db.get(Favorite, (user.id, key))
    if active and not record:
        db.add(Favorite(user_id=user.id, listing_id=key))
    elif not active and record:
        db.delete(record)
    db.commit()
    return {"saved": active}


@router.get("/messages")
def messages(user=Depends(current), db=Depends(database)):
    rows = inbox(db, user.id)
    ids = {r["listing"] for r in rows}
    from app.models.entities import User

    names = {
        u.id: u.name
        for u in db.scalars(
            select(User).where(
                User.id.in_({i for r in rows for i in (r["recipient"], r["sender"])})
            )
        )
    }
    titles = {
        i.id: i.title for i in db.scalars(select(Listing).where(Listing.id.in_(ids)))
    }
    for r in rows:
        r.update(
            title=titles[r["listing"]],
            peer=names[r["recipient"] if r["sender"] == user.id else r["sender"]],
        )
    return rows


@router.post("/items/{key}/messages")
def send(key: int, note: Note, user=Depends(current), db=Depends(database)):
    row = lookup(db, key)
    if note.recipient == user.id:
        raise HTTPException(422, "Cannot message yourself")
    if note.recipient != row.owner_id:
        prior = db.scalar(
            select(Message).where(
                Message.listing_id == key,
                Message.sender == note.recipient,
                Message.recipient == user.id,
            )
        )
        if row.owner_id != user.id or not prior:
            raise HTTPException(403, "Invalid conversation")
    db.add(Message(listing_id=key, sender=user.id, **note.model_dump()))
    db.commit()
    return {"sent": True}


@router.post("/draft")
def draft(data: Draft, user=Depends(current)):
    return describe(data)

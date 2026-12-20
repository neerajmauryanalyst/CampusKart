from sqlalchemy import select

from app.models.entities import Favorite, Listing, Message


def catalog(db, owner=None, saved=None):
    q = select(Listing).order_by(Listing.id.desc())
    if owner:
        q = q.where(Listing.owner_id == owner)
    elif saved:
        q = q.join(Favorite).where(
            Favorite.user_id == saved, Listing.status != "removed"
        )
    else:
        q = q.where(Listing.status == "available")
    return db.scalars(q).all()


def inbox(db, uid):
    q = (
        select(Message)
        .where((Message.recipient == uid) | (Message.sender == uid))
        .order_by(Message.id)
    )
    return [
        {
            "id": m.id,
            "body": m.body,
            "sender": m.sender,
            "recipient": m.recipient,
            "created": m.created,
            "listing": m.listing_id,
        }
        for m in db.scalars(q)
    ]

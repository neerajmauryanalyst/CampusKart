from time import time

from sqlalchemy import BigInteger, ForeignKey, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


def now():
    return int(time())


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(60))
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password: Mapped[str] = mapped_column(String(255))
    admin: Mapped[bool] = mapped_column(default=False)


class SessionToken(Base):
    __tablename__ = "sessions"
    digest: Mapped[str] = mapped_column(String(64), primary_key=True)
    family: Mapped[str] = mapped_column(String(64), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    expires: Mapped[int] = mapped_column(BigInteger)
    used: Mapped[bool] = mapped_column(default=False)


class Listing(Base):
    __tablename__ = "listings"
    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    owner: Mapped[User] = relationship(lazy="joined")
    title: Mapped[str] = mapped_column(String(90))
    description: Mapped[str] = mapped_column(String(1200))
    price: Mapped[int]
    category: Mapped[str] = mapped_column(String(32))
    condition: Mapped[str] = mapped_column(String(20))
    location: Mapped[str] = mapped_column(String(70))
    photo: Mapped[str] = mapped_column(String(500))
    status: Mapped[str] = mapped_column(String(12), default="available", index=True)
    created: Mapped[int] = mapped_column(BigInteger, default=now)

    @property
    def seller(self):
        return self.owner.name


class Favorite(Base):
    __tablename__ = "favorites"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"), primary_key=True)


class Message(Base):
    __tablename__ = "messages"
    id: Mapped[int] = mapped_column(primary_key=True)
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"), index=True)
    sender: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    recipient: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    body: Mapped[str] = mapped_column(String(1000))
    created: Mapped[int] = mapped_column(BigInteger, default=now)

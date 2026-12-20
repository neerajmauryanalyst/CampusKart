from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class Login(BaseModel):
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)


class Register(Login):
    name: str = Field(min_length=2, max_length=60, pattern=r"\S.*\S")


class Clean(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, from_attributes=True)


class Draft(Clean):
    title: str = Field(min_length=3, max_length=90)
    category: Literal["Books", "Electronics", "Cycles", "Hostel", "Sports", "Other"]
    condition: Literal["Like new", "Good", "Fair"]
    description: str = Field(default="", max_length=1200)


class Product(Draft):
    price: int = Field(ge=1, le=1000000)
    location: str = Field(min_length=2, max_length=70)


class Item(Product):
    id: int
    seller: str
    owner_id: int
    photo: str
    status: str
    created: int


class Note(Clean):
    recipient: int
    body: str = Field(min_length=1, max_length=1000)

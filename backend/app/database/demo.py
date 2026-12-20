from sqlalchemy import select

from app.api.auth import dummy
from app.models.entities import Listing, User, now

examples = [
    (
        "MacBook Air M1 · 8GB / 256GB",
        38500,
        "Electronics",
        "Krishna Bhawan",
        "Includes the charger and sleeve. A few small marks on the lid.",
    ),
    (
        "Engineering Textbooks Set",
        1200,
        "Books",
        "Library",
        "Five core engineering texts with a few pencilled notes.",
    ),
    (
        "Sony Wireless Headphones",
        4500,
        "Electronics",
        "Meera Bhawan",
        "Comfortable over-ear headphones with charging cable.",
    ),
    (
        "Mountain Bike · 26 inch",
        3800,
        "Cycles",
        "Student Centre",
        "Recently serviced brakes and gears. Test rides welcome.",
    ),
    (
        "Scientific Calculator",
        650,
        "Electronics",
        "Library",
        "Working display and fresh battery.",
    ),
    (
        "Adjustable Study Lamp",
        490,
        "Hostel",
        "Gandhi Bhawan",
        "White anglepoise desk lamp with bulb.",
    ),
    (
        "Navy Laptop Backpack",
        750,
        "Other",
        "Library",
        "Padded laptop compartment with two side pockets.",
    ),
    (
        "Acoustic Guitar",
        3200,
        "Other",
        "Student Centre",
        "Full size guitar with a spare set of strings.",
    ),
    (
        "Electric Kettle",
        450,
        "Hostel",
        "Meera Bhawan",
        "Stainless steel kettle with automatic cut-off.",
    ),
    ("Badminton Set", 850, "Sports", "Gym", "Two rackets and shuttlecocks."),
    (
        "Programming in Python",
        300,
        "Books",
        "Library",
        "Introductory textbook with exercises.",
    ),
    (
        "Mesh Study Chair",
        1600,
        "Hostel",
        "Krishna Bhawan",
        "Adjustable height and armrests.",
    ),
]


def seed(db):
    if db.scalar(select(Listing.id).limit(1)):
        return
    users = []
    for i, name in enumerate(["Riya Sharma", "Aarav Rao", "Ananya Patel", "Dev Kumar"]):
        u = User(email=f"student{i}@campus.invalid", name=name, password=dummy)
        db.add(u)
        users.append(u)
    for i in reversed(range(len(examples))):
        title, price, category, location, description = examples[i]
        db.add(
            Listing(
                title=title,
                price=price,
                category=category,
                location=location,
                description=description,
                condition=["Like new", "Good", "Like new", "Good", "Fair"][i % 5],
                photo=f"/{i}.jpg",
                created=now() - i * 3400 - 900,
                owner=users[i % 4],
            )
        )
    db.commit()

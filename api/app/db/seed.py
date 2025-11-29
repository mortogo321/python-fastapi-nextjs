"""
Database seeder for development environment.
Uses upsert logic to avoid duplicates.
"""

from sqlalchemy import create_engine, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.models.user import User
from app.models.item import Item


def get_seed_users() -> list[dict]:
    """Seed data for users."""
    return [
        {
            "email": "admin@example.com",
            "hashed_password": get_password_hash("admin123"),
            "full_name": "Admin User",
            "is_active": True,
            "is_superuser": True,
        },
        {
            "email": "user@example.com",
            "hashed_password": get_password_hash("user123"),
            "full_name": "Regular User",
            "is_active": True,
            "is_superuser": False,
        },
        {
            "email": "demo@example.com",
            "hashed_password": get_password_hash("demo123"),
            "full_name": "Demo User",
            "is_active": True,
            "is_superuser": False,
        },
    ]


def get_seed_items(user_id_map: dict[str, int]) -> list[dict]:
    """Seed data for items."""
    return [
        {
            "title": "First Item",
            "description": "This is the first item created by admin",
            "owner_id": user_id_map.get("admin@example.com"),
        },
        {
            "title": "Second Item",
            "description": "Another item from admin user",
            "owner_id": user_id_map.get("admin@example.com"),
        },
        {
            "title": "User's Item",
            "description": "An item created by regular user",
            "owner_id": user_id_map.get("user@example.com"),
        },
        {
            "title": "Demo Item",
            "description": "Sample item for demo purposes",
            "owner_id": user_id_map.get("demo@example.com"),
        },
    ]


def upsert_users(session: Session) -> dict[str, int]:
    """
    Upsert users and return a mapping of email to user id.
    """
    users_data = get_seed_users()
    user_id_map = {}

    for user_data in users_data:
        stmt = (
            insert(User)
            .values(**user_data)
            .on_conflict_do_update(
                index_elements=["email"],
                set_={
                    "full_name": user_data["full_name"],
                    "is_active": user_data["is_active"],
                    "is_superuser": user_data["is_superuser"],
                },
            )
            .returning(User.id)
        )
        result = session.execute(stmt)
        user_id = result.scalar_one()
        user_id_map[user_data["email"]] = user_id
        print(f"  Upserted user: {user_data['email']} (id={user_id})")

    return user_id_map


def upsert_items(session: Session, user_id_map: dict[str, int]) -> None:
    """
    Upsert items using title + owner_id as unique constraint.
    """
    items_data = get_seed_items(user_id_map)

    for item_data in items_data:
        if item_data["owner_id"] is None:
            print(f"  Skipping item '{item_data['title']}': owner not found")
            continue

        # Check if item exists
        existing = session.execute(
            select(Item).where(
                Item.title == item_data["title"],
                Item.owner_id == item_data["owner_id"],
            )
        ).scalar_one_or_none()

        if existing:
            # Update existing
            existing.description = item_data["description"]
            print(f"  Updated item: {item_data['title']} (id={existing.id})")
        else:
            # Insert new
            item = Item(**item_data)
            session.add(item)
            session.flush()
            print(f"  Created item: {item_data['title']} (id={item.id})")


def run_seed() -> None:
    """Run the database seeder."""
    print("Starting database seeder...")

    engine = create_engine(settings.sync_database_url)

    with Session(engine) as session:
        try:
            print("Seeding users...")
            user_id_map = upsert_users(session)

            print("Seeding items...")
            upsert_items(session, user_id_map)

            session.commit()
            print("Database seeding completed successfully!")

        except Exception as e:
            session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    run_seed()

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.item import Item
from app.schemas.item import ItemCreate, ItemUpdate


class ItemService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, item_id: int) -> Item | None:
        result = await self.db.execute(select(Item).where(Item.id == item_id))
        return result.scalar_one_or_none()

    async def get_multi(
        self,
        *,
        owner_id: int | None = None,
        skip: int = 0,
        limit: int = 100,
    ) -> tuple[list[Item], int]:
        query = select(Item)
        count_query = select(func.count(Item.id))

        if owner_id is not None:
            query = query.where(Item.owner_id == owner_id)
            count_query = count_query.where(Item.owner_id == owner_id)

        count_result = await self.db.execute(count_query)
        total = count_result.scalar() or 0

        query = query.offset(skip).limit(limit).order_by(Item.created_at.desc())
        result = await self.db.execute(query)
        items = list(result.scalars().all())

        return items, total

    async def create(self, item_in: ItemCreate, owner_id: int) -> Item:
        item = Item(
            title=item_in.title,
            description=item_in.description,
            owner_id=owner_id,
        )
        self.db.add(item)
        await self.db.flush()
        await self.db.refresh(item)
        return item

    async def update(self, item: Item, item_in: ItemUpdate) -> Item:
        update_data = item_in.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(item, field, value)

        await self.db.flush()
        await self.db.refresh(item)
        return item

    async def delete(self, item: Item) -> None:
        await self.db.delete(item)
        await self.db.flush()

import math

from fastapi import APIRouter, HTTPException, Query, status

from app.core.deps import CurrentUser, DbSession
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.item import ItemCreate, ItemResponse, ItemUpdate
from app.services.item import ItemService

router = APIRouter()


@router.get("", response_model=PaginatedResponse[ItemResponse])
async def list_items(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
) -> PaginatedResponse[ItemResponse]:
    service = ItemService(db)
    skip = (page - 1) * page_size
    items, total = await service.get_multi(owner_id=current_user.id, skip=skip, limit=page_size)

    return PaginatedResponse(
        items=[ItemResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=math.ceil(total / page_size) if total > 0 else 0,
    )


@router.post("", response_model=ItemResponse, status_code=status.HTTP_201_CREATED)
async def create_item(
    db: DbSession,
    current_user: CurrentUser,
    item_in: ItemCreate,
) -> ItemResponse:
    service = ItemService(db)
    item = await service.create(item_in, owner_id=current_user.id)
    return ItemResponse.model_validate(item)


@router.get("/{item_id}", response_model=ItemResponse)
async def get_item(
    db: DbSession,
    current_user: CurrentUser,
    item_id: int,
) -> ItemResponse:
    service = ItemService(db)
    item = await service.get_by_id(item_id)

    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    if item.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    return ItemResponse.model_validate(item)


@router.put("/{item_id}", response_model=ItemResponse)
async def update_item(
    db: DbSession,
    current_user: CurrentUser,
    item_id: int,
    item_in: ItemUpdate,
) -> ItemResponse:
    service = ItemService(db)
    item = await service.get_by_id(item_id)

    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    if item.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    item = await service.update(item, item_in)
    return ItemResponse.model_validate(item)


@router.delete("/{item_id}", response_model=MessageResponse)
async def delete_item(
    db: DbSession,
    current_user: CurrentUser,
    item_id: int,
) -> MessageResponse:
    service = ItemService(db)
    item = await service.get_by_id(item_id)

    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    if item.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    await service.delete(item)
    return MessageResponse(message="Item deleted successfully")

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbSession
from app.schemas.user import UserResponse, UserUpdate
from app.services.user import UserService

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user(current_user: CurrentUser) -> UserResponse:
    return UserResponse.model_validate(current_user)


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    db: DbSession,
    current_user: CurrentUser,
    user_in: UserUpdate,
) -> UserResponse:
    service = UserService(db)
    user = await service.update(current_user, user_in)
    return UserResponse.model_validate(user)

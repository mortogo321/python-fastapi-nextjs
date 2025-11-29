from fastapi import APIRouter
from sqlalchemy import text

from app.core.deps import DbSession

router = APIRouter()


@router.get("")
async def health_check() -> dict[str, str]:
    return {"status": "healthy"}


@router.get("/db")
async def db_health_check(db: DbSession) -> dict[str, str]:
    try:
        await db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": str(e)}

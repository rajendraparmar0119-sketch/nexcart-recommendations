from typing import Any, Optional
from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.api import dependencies
from app.models.event import UserEvent
from app.models.user import User
from app.schemas.event import UserEventCreate, UserEvent as UserEventSchema

router = APIRouter()

async def get_optional_user(
    request: Request, db: AsyncSession = Depends(dependencies.get_db)
) -> Optional[User]:
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        return None
    try:
        scheme, token = auth_header.split()
        if scheme.lower() != "bearer":
            return None
        return await dependencies.get_current_user(db=db, token=token)
    except Exception:
        return None

@router.post("/", response_model=UserEventSchema)
async def track_event(
    event_in: UserEventCreate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: Optional[User] = Depends(get_optional_user)
) -> Any:
    """Track user behaviors like viewing products, clicks. Allows anonymous tracking too if NO token."""
    user_id = current_user.id if current_user else None
    
    db_obj = UserEvent(**event_in.model_dump(), user_id=user_id)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

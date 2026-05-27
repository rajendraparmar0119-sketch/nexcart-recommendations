from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UserEventBase(BaseModel):
    session_id: Optional[str] = None
    product_id: Optional[int] = None
    event_type: str # click, view, add_to_cart, purchase
    time_spent_seconds: Optional[int] = 0

class UserEventCreate(UserEventBase):
    pass

class UserEvent(UserEventBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

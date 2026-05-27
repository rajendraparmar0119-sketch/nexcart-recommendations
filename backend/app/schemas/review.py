from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.user import User

class ReviewBase(BaseModel):
    product_id: int
    rating: int # 1-5
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    pass

class Review(ReviewBase):
    id: int
    user_id: int
    likes: int
    created_at: datetime
    user: Optional[User] = None
    
    class Config:
        from_attributes = True

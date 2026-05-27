from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.schemas.product import Product

class CartItemBase(BaseModel):
    product_id: int
    quantity: int = 1

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    quantity: int

class CartItem(CartItemBase):
    id: int
    user_id: int
    added_at: datetime
    product: Optional[Product] = None
    
    class Config:
        from_attributes = True

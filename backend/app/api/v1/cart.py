from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.api import dependencies
from app.models.cart import CartItem
from app.models.user import User
from app.schemas.cart import CartItemCreate, CartItem as CartItemSchema, CartItemUpdate

router = APIRouter()

@router.get("/", response_model=List[CartItemSchema])
async def read_cart(
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Retrieve user cart items."""
    result = await db.execute(
        select(CartItem)
        .options(selectinload(CartItem.product))
        .where(CartItem.user_id == current_user.id)
    )
    return result.scalars().all()

@router.post("/", response_model=CartItemSchema)
async def add_to_cart(
    item_in: CartItemCreate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Add item to cart."""
    db_obj = CartItem(**item_in.model_dump(), user_id=current_user.id)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product)).where(CartItem.id == db_obj.id)
    )
    return result.scalars().first()

@router.put("/{item_id}", response_model=CartItemSchema)
async def update_cart_item(
    item_id: int,
    item_in: CartItemUpdate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Update cart item quantity."""
    result = await db.execute(select(CartItem).where(CartItem.id == item_id, CartItem.user_id == current_user.id))
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    item.quantity = item_in.quantity
    await db.commit()
    await db.refresh(item)
    
    result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product)).where(CartItem.id == item.id)
    )
    return result.scalars().first()

@router.delete("/{item_id}")
async def remove_cart_item(
    item_id: int,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Remove item from cart."""
    result = await db.execute(select(CartItem).where(CartItem.id == item_id, CartItem.user_id == current_user.id))
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    await db.delete(item)
    await db.commit()
    return {"success": True}

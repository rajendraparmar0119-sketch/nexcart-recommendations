from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.api import dependencies
from app.models.order import Order, OrderItem
from app.models.cart import CartItem
from app.models.user import User
from app.schemas.order import OrderCreate, Order as OrderSchema, OrderStatusUpdate

router = APIRouter()

@router.get("/admin/all", response_model=List[OrderSchema])
async def read_all_orders(
    skip: int = 0, limit: int = 100,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Retrieve all orders (Superuser only)."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.product))
        .order_by(Order.created_at.desc())
        .offset(skip).limit(limit)
    )
    return result.scalars().all()

@router.patch("/admin/{order_id}/status", response_model=OrderSchema)
async def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Update order status (Superuser only)."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.id == order_id)
    )
    db_order = result.scalars().first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    db_order.status = status_in.status
    await db.commit()
    await db.refresh(db_order)
    return db_order

@router.get("/{order_id}", response_model=OrderSchema)
async def read_order(
    order_id: int,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Retrieve a specific order."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.id == order_id)
    )
    db_order = result.scalars().first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if not current_user.is_superuser and db_order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    return db_order

@router.get("/", response_model=List[OrderSchema])
async def read_orders(
    skip: int = 0, limit: int = 100,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Retrieve user orders."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .offset(skip).limit(limit)
    )
    return result.scalars().all()

@router.post("/", response_model=OrderSchema)
async def create_order(
    order_in: OrderCreate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    """Create a new order from cart items."""
    cart_result = await db.execute(
        select(CartItem).options(selectinload(CartItem.product)).where(CartItem.user_id == current_user.id)
    )
    cart_items = cart_result.scalars().all()
    
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
        
    calculated_total = sum(item.product.price * item.quantity for item in cart_items)
    
    db_order = Order(
        user_id=current_user.id,
        total_amount=calculated_total,
        shipping_address=order_in.shipping_address,
        status="pending"
    )
    db.add(db_order)
    await db.commit()
    await db.refresh(db_order)
    
    for item in cart_items:
        db_order_item = OrderItem(
            order_id=db_order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            price_at_time=item.product.price
        )
        db.add(db_order_item)
        await db.delete(item)
        
    await db.commit()
    
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.id == db_order.id)
    )
    return result.scalars().first()

from typing import Any, List, Dict
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.api import dependencies
from app.models.review import Review
from app.models.user import User
from app.models.order import Order, OrderItem
from app.schemas.review import ReviewCreate, Review as ReviewSchema

router = APIRouter()

@router.get("/product/{product_id}", response_model=List[ReviewSchema])
async def read_product_reviews(
    product_id: int, skip: int = 0, limit: int = 100, db: AsyncSession = Depends(dependencies.get_db)
) -> Any:
    result = await db.execute(
        select(Review).options(selectinload(Review.user)).where(Review.product_id == product_id).order_by(Review.created_at.desc()).offset(skip).limit(limit)
    )
    return result.scalars().all()

@router.get("/verify-purchase/{product_id}")
async def verify_purchase(
    product_id: int,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Dict[str, bool]:
    """Check if the current user has purchased the product."""
    # An order is considered a "purchase" if status is paid, shipped, or delivered
    query = select(OrderItem).join(Order).where(
        Order.user_id == current_user.id,
        OrderItem.product_id == product_id,
        Order.status.in_(["paid", "shipped", "delivered"])
    )
    result = await db.execute(query)
    purchased = result.scalars().first() is not None
    return {"has_purchased": purchased}

@router.post("/", response_model=ReviewSchema)
async def create_review(
    review_in: ReviewCreate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user)
) -> Any:
    if review_in.rating < 1 or review_in.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
        
    # Check if user has purchased the product
    query = select(OrderItem).join(Order).where(
        Order.user_id == current_user.id,
        OrderItem.product_id == review_in.product_id,
        Order.status.in_(["paid", "shipped", "delivered"])
    )
    result = await db.execute(query)
    if not result.scalars().first():
        raise HTTPException(
            status_code=403, 
            detail="Only verified purchasers can review this product."
        )
        
    # Check if user already reviewed this product
    existing_review = await db.execute(
        select(Review).where(Review.user_id == current_user.id, Review.product_id == review_in.product_id)
    )
    if existing_review.scalars().first():
        raise HTTPException(status_code=400, detail="You have already reviewed this product.")

    db_obj = Review(**review_in.model_dump(), user_id=current_user.id)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    result = await db.execute(
        select(Review).options(selectinload(Review.user)).where(Review.id == db_obj.id)
    )
    return result.scalars().first()

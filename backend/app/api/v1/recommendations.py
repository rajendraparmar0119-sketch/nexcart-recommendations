from typing import Any, List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.api import dependencies
from app.models.product import Product
from app.models.user import User
from app.schemas.product import Product as ProductSchema
from app.services.recommendation import RecommendationEngine
from app.api.v1.events import get_optional_user

router = APIRouter()

@router.get("/", response_model=List[ProductSchema])
async def get_personalized_recommendations(
    limit: int = 10,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: Optional[User] = Depends(get_optional_user)
) -> Any:
    """Get hybrid recommendations for the user or trending for anonymous."""
    recommender = RecommendationEngine(db)
    recommended_ids = await recommender.get_recommendations(current_user, limit=limit)
    
    if not recommended_ids:
        # Fallback to random or recent products
        result = await db.execute(select(Product).options(selectinload(Product.category)).limit(limit))
        return result.scalars().all()
        
    result = await db.execute(
        select(Product)
        .options(selectinload(Product.category))
        .where(Product.id.in_(recommended_ids))
    )
    products = result.scalars().all()
    # Sort according to recommendation engine order
    sorted_products = []
    for p_id in recommended_ids:
        for p in products:
            if p.id == p_id and p not in sorted_products:
                sorted_products.append(p)
                
    return sorted_products

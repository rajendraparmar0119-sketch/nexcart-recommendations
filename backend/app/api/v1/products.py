from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from sqlalchemy.orm import selectinload

from app.api import dependencies
from app.models.product import Product, Category
from app.models.user import User
from app.schemas.product import ProductCreate, Product as ProductSchema, ProductUpdate, CategoryCreate, CategoryUpdate, Category as CategorySchema

router = APIRouter()

@router.get("/categories", response_model=List[CategorySchema])
async def read_categories(
    skip: int = 0, limit: int = 100, db: AsyncSession = Depends(dependencies.get_db)
) -> Any:
    """Retrieve categories."""
    result = await db.execute(select(Category).offset(skip).limit(limit))
    return result.scalars().all()

@router.post("/categories", response_model=CategorySchema)
async def create_category(
    category_in: CategoryCreate, 
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Create new category."""
    db_obj = Category(**category_in.model_dump())
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.put("/categories/{category_id}", response_model=CategorySchema)
async def update_category(
    category_id: int,
    category_in: CategoryUpdate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Update category."""
    result = await db.execute(select(Category).where(Category.id == category_id))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
        
    update_data = category_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
        
    await db.commit()
    await db.refresh(category)
    return category

@router.delete("/categories/{category_id}")
async def delete_category(
    category_id: int,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Delete category."""
    result = await db.execute(select(Category).where(Category.id == category_id))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
        
    await db.delete(category)
    await db.commit()
    return {"success": True}

@router.get("/", response_model=List[ProductSchema])
async def read_products(
    skip: int = 0, 
    limit: int = 100, 
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(dependencies.get_db)
) -> Any:
    """Retrieve products."""
    query = select(Product).options(selectinload(Product.category))
    
    if category_id:
        query = query.where(Product.category_id == category_id)
    if search:
        query = query.where(
            (Product.name.ilike(f"%{search}%")) | 
            (Product.description.ilike(f"%{search}%"))
        )
        
    result = await db.execute(query.offset(skip).limit(limit))
    return result.scalars().all()

@router.get("/count", response_model=int)
async def count_products(
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(dependencies.get_db)
) -> Any:
    """Get total product count."""
    query = select(func.count(Product.id))
    
    if category_id:
        query = query.where(Product.category_id == category_id)
    if search:
        query = query.where(
            (Product.name.ilike(f"%{search}%")) | 
            (Product.description.ilike(f"%{search}%"))
        )
        
    result = await db.execute(query)
    return result.scalar() or 0

@router.post("/", response_model=ProductSchema)
async def create_product(
    product_in: ProductCreate, 
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Create new product."""
    db_obj = Product(**product_in.model_dump())
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    # Eager load category to return valid nested schema
    result = await db.execute(select(Product).options(selectinload(Product.category)).where(Product.id == db_obj.id))
    return result.scalars().first()

@router.get("/{product_id}", response_model=ProductSchema)
async def read_product(
    product_id: int, db: AsyncSession = Depends(dependencies.get_db)
) -> Any:
    """Get product by ID."""
    result = await db.execute(select(Product).options(selectinload(Product.category)).where(Product.id == product_id))
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=ProductSchema)
async def update_product(
    product_id: int,
    product_in: ProductUpdate,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Update product."""
    result = await db.execute(select(Product).options(selectinload(Product.category)).where(Product.id == product_id))
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    update_data = product_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
        
    await db.commit()
    await db.refresh(product)
    
    # Reload to ensure relations exist if needed
    result = await db.execute(select(Product).options(selectinload(Product.category)).where(Product.id == product.id))
    return result.scalars().first()

@router.delete("/{product_id}")
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_superuser)
) -> Any:
    """Delete product."""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    await db.delete(product)
    await db.commit()
    return {"success": True}

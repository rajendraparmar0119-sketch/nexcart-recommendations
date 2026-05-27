import pandas as pd
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, case
from typing import List, Optional

from app.models.user import User
from app.models.product import Product
from app.models.event import UserEvent
from app.models.order import Order, OrderItem
from app.models.review import Review

class RecommendationEngine:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_trending_products(self, limit: int = 10) -> List[int]:
        # Weighted trending based on event types and time spent
        # purchase=10, add_to_cart=5, view=1, plus time_spent bonus
        score_expr = func.sum(
            case(
                (UserEvent.event_type == 'purchase', 10),
                (UserEvent.event_type == 'add_to_cart', 5),
                (UserEvent.event_type == 'view', 1),
                else_=0
            ) + (UserEvent.time_spent_seconds / 60.0)
        ).label('score')
        
        result = await self.db.execute(
            select(UserEvent.product_id, score_expr)
            .group_by(UserEvent.product_id)
            .order_by(score_expr.desc())
            .limit(limit)
        )
        return [row[0] for row in result.all() if row[0] is not None]

    async def get_collaborative_filtering(self, user_id: int, limit: int = 5) -> List[int]:
        # Based on purchase history overlap
        # Users who bought what this user bought also bought...
        user_orders = await self.db.execute(
            select(OrderItem.product_id).join(Order).where(Order.user_id == user_id)
        )
        user_products = [r[0] for r in user_orders.all()]
        
        if not user_products:
            return []
            
        similar_users_q = await self.db.execute(
            select(Order.user_id).join(OrderItem).where(OrderItem.product_id.in_(user_products), Order.user_id != user_id)
        )
        similar_users = [r[0] for r in similar_users_q.all()]
        
        if not similar_users:
            return []
            
        recommended_q = await self.db.execute(
            select(OrderItem.product_id, func.count(OrderItem.id).label('score'))
            .join(Order)
            .where(Order.user_id.in_(similar_users), ~OrderItem.product_id.in_(user_products))
            .group_by(OrderItem.product_id)
            .order_by(func.count(OrderItem.id).desc())
            .limit(limit)
        )
        return [r[0] for r in recommended_q.all() if r[0] is not None]

    async def get_content_based(self, user_id: int, limit: int = 5) -> List[int]:
        # Based on categories of frequently viewed/purchased items
        user_events = await self.db.execute(
            select(Product.category_id).join(UserEvent, UserEvent.product_id == Product.id).where(UserEvent.user_id == user_id)
        )
        categories = [r[0] for r in user_events.all()]
        if not categories:
            return []
            
        # Get most common category
        most_common = max(set(categories), key=categories.count)
        
        recommended_q = await self.db.execute(
            select(Product.id)
            .where(Product.category_id == most_common)
            .limit(limit)
        )
        return [r[0] for r in recommended_q.all()]

    async def get_age_group_recommendations(self, user: User, limit: int = 5) -> List[int]:
        if not user.age_group:
            return []
        
        score_expr = func.count(UserEvent.id).label('score')
        
        result = await self.db.execute(
            select(UserEvent.product_id, score_expr)
            .join(User, User.id == UserEvent.user_id)
            .where(User.age_group == user.age_group)
            .group_by(UserEvent.product_id)
            .order_by(score_expr.desc())
            .limit(limit)
        )
        return [row[0] for row in result.all() if row[0] is not None]

    async def get_recommendations(self, current_user: Optional[User], limit: int = 10) -> List[int]:
        product_ids = set()
        
        # 1. Trending Products (Everyone gets some of these)
        trending = await self.get_trending_products(limit=limit//3)
        product_ids.update(trending)
        
        if current_user:
            # 2. Collaborative Filtering
            collab = await self.get_collaborative_filtering(current_user.id, limit=limit//3)
            product_ids.update(collab)
            
            # 3. Content Based (Browsing behavior / Category similarity)
            content = await self.get_content_based(current_user.id, limit=limit//4)
            product_ids.update(content)
            
            # 4. Age Group Segmentation
            age_recs = await self.get_age_group_recommendations(current_user, limit=limit//4)
            product_ids.update(age_recs)
            
        # Fallback to general trending if not enough recommendations
        if len(product_ids) < limit:
            more_trending = await self.get_trending_products(limit=limit * 2)
            for p in more_trending:
                if p not in product_ids:
                    product_ids.add(p)
                if len(product_ids) >= limit:
                    break
                    
        return list(product_ids)[:limit]

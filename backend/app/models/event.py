from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.db.base import Base

class UserEvent(Base):
    __tablename__ = "user_events"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=True) # Nullable for anonymous views
    session_id = Column(String, index=True, nullable=True)
    product_id = Column(Integer, ForeignKey("products.id"), index=True, nullable=True)
    event_type = Column(String, nullable=False) # click, view, add_to_cart, purchase
    time_spent_seconds = Column(Integer, default=0) # Track time spent
    created_at = Column(DateTime(timezone=True), server_default=func.now())

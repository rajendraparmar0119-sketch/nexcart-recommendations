import asyncio
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy.future import select

async def update_pwd():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == "admin@example.com"))
        user = result.scalars().first()
        if user:
            user.hashed_password = get_password_hash("admin123")
            await db.commit()
            print("Password updated to: admin123")
        else:
            print("User not found")

asyncio.run(update_pwd())

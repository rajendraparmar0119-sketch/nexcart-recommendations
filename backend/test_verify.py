import asyncio
from app.core import security
from app.db.session import AsyncSessionLocal
from app.models.user import User
from sqlalchemy.future import select

async def run_test():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == "admin@example.com"))
        user = result.scalars().first()
        if user:
            print("Hash:", user.hashed_password)
            try:
                res = security.verify_password("admin123", user.hashed_password)
                print("Verify result:", res)
            except Exception as e:
                import traceback
                traceback.print_exc()

asyncio.run(run_test())

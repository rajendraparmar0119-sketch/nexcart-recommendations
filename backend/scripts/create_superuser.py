import asyncio
import argparse
from sqlalchemy.future import select

from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.core.security import get_password_hash

async def create_superuser(email: str, password: str, full_name: str = "Admin"):
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalars().first()
        
        if user:
            print(f"User {email} already exists. Updating to superuser...")
            user.is_superuser = True
            if not user.is_active:
                user.is_active = True
        else:
            print(f"Creating superuser {email}...")
            user = User(
                email=email,
                hashed_password=get_password_hash(password),
                full_name=full_name,
                is_superuser=True,
                is_active=True
            )
            db.add(user)
        
        await db.commit()
        print("Done!")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create a superuser for the Recommendation System.")
    parser.add_argument("--email", type=str, required=True, help="Email address of the admin.")
    parser.add_argument("--password", type=str, required=True, help="Password for the admin.")
    parser.add_argument("--name", type=str, default="Admin", help="Full name of the admin.")
    
    args = parser.parse_args()
    
    asyncio.run(create_superuser(args.email, args.password, args.name))

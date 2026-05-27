import asyncio
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.api.v1.cart import add_to_cart
from app.schemas.cart import CartItemCreate
from sqlalchemy.future import select

async def test_add():
    try:
        async with AsyncSessionLocal() as db:
            user = await db.execute(select(User).limit(1))
            user = user.scalars().first()
            item = CartItemCreate(product_id=15889, quantity=1)
            cart_resp = await add_to_cart(item_in=item, db=db, current_user=user)
            print("Cart SUCCESS!")
    except Exception as e:
        import traceback
        traceback.print_exc()

asyncio.run(test_add())

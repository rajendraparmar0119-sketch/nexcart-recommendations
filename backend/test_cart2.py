import asyncio
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.api.v1.auth import login_access_token
from app.api.v1.cart import add_to_cart
from app.api.dependencies import get_current_user
from app.schemas.cart import CartItemCreate
from fastapi.security import OAuth2PasswordRequestForm

async def test_add():
    try:
        async with AsyncSessionLocal() as db:
            form = OAuth2PasswordRequestForm(username="admin@example.com", password="admin123", scope="", client_id="", client_secret="")
            token_resp = await login_access_token(db=db, form_data=form)
            token = token_resp["access_token"]
            
            user = await get_current_user(db=db, token=token)
            
            item = CartItemCreate(product_id=1, quantity=1)
            cart_resp = await add_to_cart(item_in=item, db=db, current_user=user)
            print("Cart SUCCESS!")
    except Exception as e:
        import traceback
        traceback.print_exc()

asyncio.run(test_add())

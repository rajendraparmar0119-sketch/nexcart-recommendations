import asyncio
from app.db.session import AsyncSessionLocal
from app.models.user import User
from sqlalchemy.future import select
from app.api.v1.auth import login_for_access_token
from fastapi.security import OAuth2PasswordRequestForm
import traceback

async def run_test():
    try:
        class MockDB:
            async def execute(self, q):
                class Res:
                    def scalars(self):
                        class Sc:
                            def first(self):
                                return None
                        return Sc()
                return Res()

        async with AsyncSessionLocal() as db:
            form_data = OAuth2PasswordRequestForm(username="admin@example.com", password="admin123", scope="", client_id="", client_secret="")
            res = await login_for_access_token(form_data=form_data, db=db)
            print("SUCCESS:", res)
    except Exception as e:
        print("ERROR:")
        traceback.print_exc()

asyncio.run(run_test())

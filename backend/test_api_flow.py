import asyncio
import httpx

async def test_full_flow():
    async with httpx.AsyncClient() as client:
        # 1. Login
        resp = await client.post("http://localhost:8000/api/v1/auth/login", data={"username": "admin@example.com", "password": "admin123"})
        print("Login Status:", resp.status_code)
        if resp.status_code != 200:
             print("Login Failed:", resp.text)
             return
        token = resp.json()["access_token"]
        print("Got Token!")

        # 2. Add to Cart
        headers = {"Authorization": f"Bearer {token}"}
        # Find a valid product first
        prod_resp = await client.get("http://localhost:8000/api/v1/products/?limit=1")
        products = prod_resp.json()
        if not products:
            print("No products!")
            return
        valid_id = products[0]["id"]
        
        cart_resp = await client.post("http://localhost:8000/api/v1/cart/", json={"product_id": valid_id, "quantity": 1}, headers=headers)
        print("Cart Status:", cart_resp.status_code)
        print("Cart Body:", cart_resp.json())

asyncio.run(test_full_flow())

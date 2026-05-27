import asyncio
from sqlalchemy.future import select
from sqlalchemy import delete
import random

from app.db.session import AsyncSessionLocal
from app.models.product import Category, Product
from app.models.review import Review
from app.models.event import UserEvent
from app.models.user import User

categories_data = [
    {"name": "Electronics", "description": "Latest gadgets and devices"},
    {"name": "Apparel", "description": "Trendy clothing and accessories"},
    {"name": "Home & Kitchen", "description": "Everything for your home"},
    {"name": "Books", "description": "Bestsellers and classics"}
]

products_data = [
    {"name": "Wireless Noise-Canceling Headphones", "description": "Premium over-ear headphones with 30-hour battery life and deep bass.", "price": 299.99, "stock": 50, "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80", "category_index": 0},
    {"name": "4K Ultra HD Smart TV", "description": "Experience cinema-quality entertainment with vibrant colors and smart apps.", "price": 799.00, "stock": 15, "image_url": "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80", "category_index": 0},
    {"name": "Minimalist Smartwatch", "description": "Track your fitness and stay connected with this sleek, waterproof smartwatch.", "price": 199.50, "stock": 120, "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80", "category_index": 0},
    
    {"name": "Organic Cotton T-Shirt", "description": "Super soft, sustainably sourced cotton tee available in multiple colors.", "price": 25.00, "stock": 200, "image_url": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80", "category_index": 1},
    {"name": "Classic Denim Jacket", "description": "Timeless denim jacket that pairs perfectly with any casual outfit.", "price": 85.00, "stock": 45, "image_url": "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&q=80", "category_index": 1},
    {"name": "Running Sneakers", "description": "Lightweight and breathable sneakers built for daily runs and comfort.", "price": 120.00, "stock": 80, "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80", "category_index": 1},

    {"name": "Ceramic Coffee Mug Set", "description": "Set of 4 handcrafted ceramic mugs, perfect for your morning brew.", "price": 35.00, "stock": 60, "image_url": "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80", "category_index": 2},
    {"name": "Non-Stick Cookware Set", "description": "10-piece professional grade cookware set suitable for all stovetops.", "price": 150.00, "stock": 30, "image_url": "https://images.unsplash.com/photo-1588666309838-89c56baef503?w=800&q=80", "category_index": 2},
    {"name": "Aromatherapy Essential Oil Diffuser", "description": "Ultrasonic diffuser with changing LED lights and auto-shutoff.", "price": 40.00, "stock": 100, "image_url": "https://images.unsplash.com/photo-1608554287711-66bdf25d8866?w=800&q=80", "category_index": 2},

    {"name": "The Great Gatsby", "description": "A classic novel by F. Scott Fitzgerald exploring the jazz age.", "price": 15.99, "stock": 300, "image_url": "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80", "category_index": 3},
    {"name": "Python Crash Course", "description": "A hands-on, project-based introduction to programming from No Starch Press.", "price": 39.95, "stock": 85, "image_url": "https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?w=800&q=80", "category_index": 3},
    {"name": "Atomic Habits", "description": "An easy and proven way to build good habits and break bad ones.", "price": 27.00, "stock": 150, "image_url": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&q=80", "category_index": 3},
]

async def seed_db():
    async with AsyncSessionLocal() as db:
        print("Starting seeding process...")

        # 1. Clear existing data safely
        await db.execute(delete(UserEvent))
        await db.execute(delete(Review))
        await db.execute(delete(Product))
        await db.execute(delete(Category))
        
        # 2. Insert Categories
        db_categories = []
        for cat in categories_data:
            c = Category(name=cat["name"], description=cat["description"])
            db.add(c)
            db_categories.append(c)
        await db.commit()
        for c in db_categories:
            await db.refresh(c)
            
        print(f"Created {len(db_categories)} categories.")

        # 3. Insert Products
        db_products = []
        for p in products_data:
            cat_id = db_categories[p["category_index"]].id
            prod = Product(
                name=p["name"],
                description=p["description"],
                price=p["price"],
                stock=p["stock"],
                image_url=p["image_url"],
                category_id=cat_id
            )
            db.add(prod)
            db_products.append(prod)
        await db.commit()
        for p in db_products:
            await db.refresh(p)
            
        print(f"Created {len(db_products)} products.")

        # 4. Find the admin user to attach reviews/events to
        result = await db.execute(select(User).limit(1))
        user = result.scalars().first()

        if user:
            print("Creating dummy reviews & tracking events...")
            # 5. Insert Fake Reviews
            for prod in db_products:
                if random.random() > 0.3: # 70% chance of having a review
                    rating = random.choice([4, 5])
                    text = "Absolutely love this product!" if rating == 5 else "Pretty good, no major complaints."
                    rev = Review(product_id=prod.id, user_id=user.id, rating=rating, comment=text)
                    db.add(rev)
            
            # 6. Insert Fake Tracking Events (For Trending Recommendations)
            event_types = ["view", "view", "view", "add_to_cart", "purchase"]
            for _ in range(50):
                prod = random.choice(db_products)
                ev = UserEvent(
                    user_id=None, # anonymous
                    product_id=prod.id,
                    event_type=random.choice(event_types),
                    time_spent_seconds=random.randint(5, 120),
                    session_id="dummy_session"
                )
                db.add(ev)
                
            await db.commit()
            print("Successfully bootstrapped the hybrid recommendation engine!")
        else:
            print("No users found. Skipping events and reviews seeding. Create an admin first using create_superuser.py")

        print("Seeding complete!")

if __name__ == "__main__":
    asyncio.run(seed_db())

import asyncio
import random
from sqlalchemy.future import select
from sqlalchemy import delete
from app.db.session import AsyncSessionLocal
from app.models.product import Category, Product

# Data lists for generating realistic product names
brands = ["Sony", "Samsung", "Apple", "Dell", "HP", "Anker", "Logitech", "Ninja", "Nike", "Adidas", "Levi's", "Gucci", "Ikea", "Cuisinart", "KitchenAid", "Penguin", "HarperCollins", "Oxford"]
adjectives = ["Pro", "Max", "Ultra", "Smart", "Wireless", "Portable", "Compact", "Premium", "Classic", "Modern", "Vintage", "Sleek", "Durable", "Eco-friendly", "Luxury", "Essential", "Advanced"]
colors = ["Black", "White", "Silver", "Space Gray", "Rose Gold", "Red", "Blue", "Green", "Midnight", "Starlight", "Crimson", "Navy", "Olive"]
materials = ["Leather", "Cotton", "Denim", "Silk", "Wool", "Ceramic", "Stainless Steel", "Glass", "Wood", "Plastic", "Aluminum"]

category_nouns = {
    "Electronics": ["Headphones", "Smartphone", "Laptop", "Tablet", "Monitor", "Keyboard", "Mouse", "Speaker", "Camera", "Microphone", "Router", "Charger", "Drone", "Watch"],
    "Apparel": ["T-Shirt", "Jeans", "Jacket", "Sweater", "Sneakers", "Boots", "Dress", "Skirt", "Shorts", "Socks", "Hat", "Scarf", "Gloves", "Belt"],
    "Home & Kitchen": ["Blender", "Coffee Maker", "Toaster", "Microwave", "Knife Set", "Pan", "Pot", "Cutting Board", "Mug", "Plate", "Bowl", "Spatula", "Lamp", "Rug", "Vase"],
    "Books": ["Novel", "Biography", "Cookbook", "Guide", "Manual", "Textbook", "Dictionary", "Anthology", "Chronicle", "History", "Mystery", "Thriller", "Romance", "Fantasy", "Sci-Fi"]
}

base_categories = [
    {"name": "Electronics", "description": "Latest gadgets and devices"},
    {"name": "Apparel", "description": "Trendy clothing and accessories"},
    {"name": "Home & Kitchen", "description": "Everything for your home"},
    {"name": "Books", "description": "Bestsellers and classics"}
]

noun_images = {
    "Headphones": ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e"],
    "Smartphone": ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"],
    "Laptop": ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853"],
    "T-Shirt": ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"],
}

category_images = {
    "Electronics": ["https://images.unsplash.com/photo-1498050108023-c5249f4df085"],
    "Apparel": ["https://images.unsplash.com/photo-1489987707025-afc232f7ea0f"],
    "Home & Kitchen": ["https://images.unsplash.com/photo-1526379095098-d400fd0bfce8"],
    "Books": ["https://images.unsplash.com/photo-1512820790803-83ca734da794"]
}

async def bulk_seed():
    async with AsyncSessionLocal() as db:
        print("Starting bulk seed process...")

        from app.models.event import UserEvent
        from app.models.review import Review
        print("Clearing dependent tables and existing products...")
        await db.execute(delete(UserEvent))
        await db.execute(delete(Review))
        await db.execute(delete(Product))
        
        result = await db.execute(select(Category))
        existing_cats = result.scalars().all()
        db_categories = {c.name: c for c in existing_cats}
        
        for cat_data in base_categories:
            if cat_data["name"] not in db_categories:
                new_cat = Category(name=cat_data["name"], description=cat_data["description"])
                db.add(new_cat)
                db_categories[cat_data["name"]] = new_cat
                
        await db.commit()

        PRODUCTS_PER_CATEGORY = 10
        total_products = 0

        for cat_name, cat_obj in db_categories.items():
            nouns = category_nouns.get(cat_name, ["Item"])
            new_products = []
            
            for i in range(PRODUCTS_PER_CATEGORY):
                brand = random.choice(brands)
                adjective = random.choice(adjectives)
                color = random.choice(colors)
                material = random.choice(materials)
                noun = random.choice(nouns)
                
                name = f"{brand} {adjective} {noun} - {color} Edition (Rev {i})"
                price = round(random.uniform(5.0, 999.99), 2)
                stock = random.randint(0, 500)
                
                image_list = noun_images.get(noun, category_images.get(cat_name, []))
                image = random.choice(image_list) if image_list else "https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
                image = f"{image}?w=800&q=80"
                
                prod = Product(
                    name=name,
                    description=f"This is a fantastic {noun} offering great value. {adjective} quality with genuine {material} components.",
                    price=price,
                    stock=stock,
                    image_url=image,
                    category_id=cat_obj.id
                )
                new_products.append(prod)
            
            db.add_all(new_products)
            await db.commit()
            total_products += len(new_products)
        
        print(f"Successfully inserted {total_products} products!")

if __name__ == "__main__":
    asyncio.run(bulk_seed())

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

# Category specific nouns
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

# Noun-specific image mappings for visual consistency
noun_images = {
    # Electronics
    "Headphones": ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e", "https://images.unsplash.com/photo-1484704849700-f032a568e944"],
    "Smartphone": ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9", "https://images.unsplash.com/photo-1580910051074-3eb694886505"],
    "Laptop": ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853", "https://images.unsplash.com/photo-1517336715484-bc9297d30163", "https://images.unsplash.com/photo-1498050108023-c5249f4df085"],
    "Tablet": ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0", "https://images.unsplash.com/photo-1561154464-82e9aff32764"],
    "Monitor": ["https://images.unsplash.com/photo-1547119957-637f8679db1e", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf"],
    "Camera": ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32", "https://images.unsplash.com/photo-1510127034890-ba27508e9f1c"],
    "Watch": ["https://images.unsplash.com/photo-1523275335684-37898b6baf30", "https://images.unsplash.com/photo-1524805444758-09916966649e"],
    "Drone": ["https://images.unsplash.com/photo-1473966968600-fa804b86827b", "https://images.unsplash.com/photo-1508614589041-895b9ec9360f"],
    
    # Apparel
    "T-Shirt": ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab", "https://images.unsplash.com/photo-1576871337622-98d48d1cf531"],
    "Jeans": ["https://images.unsplash.com/photo-1542272604-787c3835535d", "https://images.unsplash.com/photo-1541099649105-f69ad21f3246"],
    "Jacket": ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea", "https://images.unsplash.com/photo-1551028719-00167b16eac5"],
    "Sneakers": ["https://images.unsplash.com/photo-1542291026-7eec264c27ff", "https://images.unsplash.com/photo-1560769629-975ec94e6a86"],
    "Boots": ["https://images.unsplash.com/photo-1520639889313-7313c0af749a", "https://images.unsplash.com/photo-1608256246200-53e635b5b65f"],
    
    # Home & Kitchen
    "Blender": ["https://images.unsplash.com/photo-1570222094114-d054a817e56b"],
    "Coffee Maker": ["https://images.unsplash.com/photo-1517668808822-9eaa02f2a8b4"],
    "Mug": ["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d"],
    "Plate": ["https://images.unsplash.com/photo-1589829085413-56de8ae18c73"],
    "Bowl": ["https://images.unsplash.com/photo-1574362848149-11496dca3364"],
    
    # Books
    "Novel": ["https://images.unsplash.com/photo-1544947950-fa07a98d237f"],
    "Cookbook": ["https://images.unsplash.com/photo-1589829085413-56de8ae18c73"],
    "Guide": ["https://images.unsplash.com/photo-1512820790803-83ca734da794"],
}

# General fallback images per category
category_images = {
    "Electronics": ["https://images.unsplash.com/photo-1498050108023-c5249f4df085", "https://images.unsplash.com/photo-1496171367470-9ed9a91ea931"],
    "Apparel": ["https://images.unsplash.com/photo-1489987707025-afc232f7ea0f", "https://images.unsplash.com/photo-1445205170230-053b830c6050"],
    "Home & Kitchen": ["https://images.unsplash.com/photo-1526379095098-d400fd0bfce8", "https://images.unsplash.com/photo-1556911220-e15b29be8c8f"],
    "Books": ["https://images.unsplash.com/photo-1512820790803-83ca734da794", "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f"]
}

async def bulk_seed():
    async with AsyncSessionLocal() as db:
        print("Starting bulk seed process...")

        # 1. Clear existing products (optional, but requested to ensure clean state and no duplicates)
        # We must clear dependent tables first to avoid foreign key violations
        from app.models.event import UserEvent
        from app.models.review import Review
        print("Clearing dependent tables and existing products to ensure uniqueness...")
        await db.execute(delete(UserEvent))
        await db.execute(delete(Review))
        await db.execute(delete(Product))
        # Keep categories if they exist, otherwise create
        result = await db.execute(select(Category))
        existing_cats = result.scalars().all()
        
        db_categories = {c.name: c for c in existing_cats}
        
        for cat_data in base_categories:
            if cat_data["name"] not in db_categories:
                new_cat = Category(name=cat_data["name"], description=cat_data["description"])
                db.add(new_cat)
                db_categories[cat_data["name"]] = new_cat
                
        await db.commit()
        for c in db_categories.values():
            await db.refresh(c)

        print(f"Categories ready: {list(db_categories.keys())}")

        PRODUCTS_PER_CATEGORY = 2000
        total_products = 0

        # Generate unique products
        for cat_name, cat_obj in db_categories.items():
            print(f"Generating 2000 products for category: {cat_name}")
            
            nouns = category_nouns.get(cat_name, ["Item", "Product", "Thing"])
            
            generated_names = set()
            new_products = []
            
            for i in range(PRODUCTS_PER_CATEGORY):
                # Ensure unique name by appending a unique ID string if necessary
                brand = random.choice(brands)
                adjective = random.choice(adjectives)
                color = random.choice(colors)
                material = random.choice(materials)
                noun = random.choice(nouns)
                
                # Create a realistic sounding name
                if cat_name == "Electronics":
                    name = f"{brand} {adjective} {noun} - {color} Edition (Rev {i})"
                elif cat_name == "Apparel":
                    name = f"{brand} {material} {noun} ({color}) - Model {i}"
                elif cat_name == "Home & Kitchen":
                    name = f"{adjective} {material} {noun} by {brand} - V{i}"
                elif cat_name == "Books":
                    name = f"The {adjective} {noun} of {brand} (Vol {i})"
                else:
                    name = f"{adjective} {noun} - {i}"
                
                # Fallback to ensure absolute uniqueness
                while name in generated_names:
                    name = f"{name} {random.randint(1000, 9999)}"
                generated_names.add(name)
                
                # Realistic price and stock
                price = round(random.uniform(5.0, 999.99), 2)
                stock = random.randint(0, 500)
                
                # Use noun-specific image if available, else category image, else a random one from category
                image_list = noun_images.get(noun, category_images.get(cat_name, []))
                image = random.choice(image_list) if image_list else "https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
                
                # Append Unsplash sizing parameters
                image = f"{image}?w=800&q=80"
                
                prod = Product(
                    name=name,
                    description=f"This is a fantastic {noun} offering great value. {adjective} quality with genuine {material} components. Highly rated by customers.",
                    price=price,
                    stock=stock,
                    image_url=image,
                    category_id=cat_obj.id
                )
                new_products.append(prod)
            
            # Bulk save
            db.add_all(new_products)
            await db.commit()
            total_products += len(new_products)
            print(f"Inserted {len(new_products)} products for {cat_name}.")

        print(f"Successfully generated and inserted {total_products} unique products!")

if __name__ == "__main__":
    asyncio.run(bulk_seed())

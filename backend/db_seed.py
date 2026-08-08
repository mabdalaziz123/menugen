import sys
from decimal import Decimal
from app import create_app
from app.models import db, User, Restaurant, Category, MenuItem

app = create_app()

def seed_database():
    with app.app_context():
        print("Recreating database tables...")
        # Drop all tables and recreate them to ensure a clean reset of schemas and auto-increment IDs
        db.drop_all()
        db.create_all()

        print("Creating mock user...")
        user = User(name="Luigi Mario", email="owner@menugen.com")
        user.set_password("password123")
        db.session.add(user)
        db.session.flush()

        print("Creating mock restaurant...")
        # Force a predictable slug for testing ease
        restaurant = Restaurant(
            user_id=user.id,
            name="بيلا إيطاليا",
            slug="bella-italia",
            logo_url="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80",
            phone="+966501234567",
            whatsapp="+966501234567",
            address="الرياض، حي العليا",
            hours="يومياً 10:00 ص — 12:00 م",
            accent_color="#d97706",
            currency="SYP",
        )
        db.session.add(restaurant)
        db.session.flush()

        print("Creating categories...")
        categories_data = [
            {"name": "مقبلات", "icon": "salad", "display_order": 0},
            {"name": "أطباق رئيسية", "icon": "utensils", "display_order": 1},
            {"name": "حلويات", "icon": "cake", "display_order": 2},
            {"name": "مشروبات", "icon": "wine", "display_order": 3},
        ]

        categories = []
        for cat_info in categories_data:
            cat = Category(
                restaurant_id=restaurant.id,
                name=cat_info["name"],
                icon=cat_info.get("icon", "coffee"),
                display_order=cat_info["display_order"]
            )
            db.session.add(cat)
            categories.append(cat)
        
        db.session.flush()

        print("Creating menu items...")
        menu_items_data = [
            # Starters
            {
                "category_index": 0,
                "name": "Bruschetta Al Pomodoro",
                "description": "Crispy toasted garlic bread topped with marinated vine tomatoes, fresh basil, and extra virgin olive oil.",
                "price": Decimal("8.50"),
                "is_available": True,
                "display_order": 0,
                "image_url": "https://images.unsplash.com/photo-1572656631137-7935297eff55?w=600&auto=format&fit=crop&q=80"
            },
            {
                "category_index": 0,
                "name": "Caprese Salad",
                "description": "Thick slices of fresh mozzarella and heirloom tomatoes, seasoned with oregano, sweet basil, and aged balsamic reduction.",
                "price": Decimal("10.50"),
                "is_available": True,
                "display_order": 1,
                "image_url": "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?w=600&auto=format&fit=crop&q=80"
            },
            # Mains
            {
                "category_index": 1,
                "name": "Margherita Classica Pizza",
                "description": "Traditional stone-baked crust topped with San Marzano tomato sauce, fresh creamy fior di latte mozzarella, and aromatic basil leaves.",
                "price": Decimal("14.00"),
                "discount_type": "percent",
                "discount_value": Decimal("10.00"),  # 10% discount
                "is_available": True,
                "display_order": 0,
                "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80"
            },
            {
                "category_index": 1,
                "name": "Spaghetti Alla Carbonara",
                "description": "Al dente spaghetti tossed in a rich, creamy sauce of egg yolk, crispy cured guanciale, and freshly grated Pecorino Romano cheese.",
                "price": Decimal("16.50"),
                "discount_type": "fixed",
                "discount_value": Decimal("3.50"),  # 3.50 ل.س.ج fixed discount (Final: 13.00 ل.س.ج)
                "is_available": True,
                "display_order": 1,
                "image_url": "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600&auto=format&fit=crop&q=80"
            },
            {
                "category_index": 1,
                "name": "Fettuccine Al Tartufo",
                "description": "Handmade fettuccine pasta in a velvety white truffle cream sauce with wild forest mushrooms.",
                "price": Decimal("22.00"),
                "is_available": True,
                "display_order": 2,
                "image_url": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=600&auto=format&fit=crop&q=80"
            },
            # Desserts
            {
                "category_index": 2,
                "name": "Tiramisu Della Casa",
                "description": "Espresso-soaked ladyfingers layered with rich, sweetened mascarpone cream, dusted with dark cocoa powder.",
                "price": Decimal("7.50"),
                "is_available": True,
                "display_order": 0,
                "image_url": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&auto=format&fit=crop&q=80"
            },
            {
                "category_index": 2,
                "name": "Panna Cotta al Limoncello",
                "description": "Silky vanilla bean cream pudding topped with a bright, refreshing house-infused Limoncello citrus glaze.",
                "price": Decimal("8.00"),
                "discount_type": "percent",
                "discount_value": Decimal("15.00"),  # 15% discount
                "is_available": True,
                "display_order": 1,
                "image_url": "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&auto=format&fit=crop&q=80"
            },
            # Drinks
            {
                "category_index": 3,
                "name": "Chianti Classico DOCG",
                "description": "A glass of rich, dry Italian red wine featuring notes of dark cherry and classic leather undertones.",
                "price": Decimal("9.50"),
                "is_available": True,
                "display_order": 0,
                "image_url": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&auto=format&fit=crop&q=80"
            },
            {
                "category_index": 3,
                "name": "Espresso Romano",
                "description": "A bold, dark single shot of premium Italian espresso served with a fresh twist of lemon peel.",
                "price": Decimal("3.50"),
                "is_available": True,
                "display_order": 1,
                "image_url": "https://images.unsplash.com/photo-151097252790b-af4f42d87479?w=600&auto=format&fit=crop&q=80"
            }
        ]

        for item_info in menu_items_data:
            cat = categories[item_info["category_index"]]
            item = MenuItem(
                category_id=cat.id,
                name=item_info["name"],
                description=item_info["description"],
                price=item_info["price"],
                discount_type=item_info.get("discount_type"),
                discount_value=item_info.get("discount_value"),
                is_available=item_info["is_available"],
                display_order=item_info["display_order"],
                image_url=item_info.get("image_url", "")
            )
            db.session.add(item)

        db.session.commit()
        print("Database seeded successfully with premium test data!")
        print("Demo User credentials:")
        print("  Email:    owner@menugen.com")
        print("  Password: password123")
        print("  Restaurant Slug: bella-italia")

if __name__ == '__main__':
    seed_database()

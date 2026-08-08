from flask import Blueprint
from app.models import Restaurant, Category, MenuItem

public_bp = Blueprint('public', __name__)

@public_bp.route('/menu/<slug>', methods=['GET'])
def get_public_menu(slug):
    restaurant = Restaurant.query.filter_by(slug=slug).first()
    if not restaurant:
        return {
            "success": False,
            "message": "لم يتم العثور على المنيو",
            "data": None
        }, 404

    categories = Category.query.filter_by(restaurant_id=restaurant.id).order_by(Category.display_order).all()

    categories_data = []
    for category in categories:
        items = MenuItem.query.filter_by(
            category_id=category.id,
            is_available=True
        ).order_by(MenuItem.display_order).all()

        categories_data.append({
            "id": category.id,
            "name": category.name,
            "icon": category.icon,
            "display_order": category.display_order,
            "items": [item.to_dict() for item in items]
        })

    return {
        "success": True,
        "message": "تم جلب المنيو بنجاح",
        "data": {
            "restaurant": restaurant.to_public_dict(),
            "categories": categories_data
        }
    }, 200

from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Restaurant, Category
from app.models.category import ALLOWED_CATEGORY_ICONS, DEFAULT_CATEGORY_ICON
from app.routes.subscription_middleware import subscription_required



def _normalize_icon(icon_value):
    if not icon_value:
        return DEFAULT_CATEGORY_ICON
    key = str(icon_value).strip().lower()
    return key if key in ALLOWED_CATEGORY_ICONS else DEFAULT_CATEGORY_ICON

category_bp = Blueprint('category', __name__)

@category_bp.route('', methods=['GET'])
@subscription_required
def get_categories():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    categories = Category.query.filter_by(restaurant_id=restaurant.id).order_by(Category.display_order).all()
    return {
        "success": True,
        "message": "Categories retrieved successfully",
        "data": [c.to_dict() for c in categories]
    }, 200

@category_bp.route('', methods=['POST'])
@subscription_required
def create_category():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    data = request.get_json() or {}
    name = data.get('name')
    if not name or not name.strip():
        return {
            "success": False,
            "message": "Category name is required",
            "data": None
        }, 400

    try:
        # Determine the display order for the new category (place at end of the list)
        max_order_c = Category.query.filter_by(restaurant_id=restaurant.id).order_by(Category.display_order.desc()).first()
        next_order = (max_order_c.display_order + 1) if max_order_c else 0

        icon = _normalize_icon(data.get('icon'))

        category = Category(
            restaurant_id=restaurant.id,
            name=name.strip(),
            icon=icon,
            display_order=next_order
        )
        db.session.add(category)
        db.session.commit()

        return {
            "success": True,
            "message": "Category created successfully",
            "data": category.to_dict()
        }, 201
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to create category: {str(e)}",
            "data": None
        }, 500

@category_bp.route('/<int:category_id>', methods=['PUT'])
@subscription_required
def update_category(category_id):
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    category = Category.query.filter_by(id=category_id, restaurant_id=restaurant.id).first()
    if not category:
        return {
            "success": False,
            "message": "Category not found or access denied",
            "data": None
        }, 404

    data = request.get_json() or {}
    name = data.get('name')
    icon = data.get('icon')

    if name is not None:
        if not str(name).strip():
            return {
                "success": False,
                "message": "Category name is required",
                "data": None
            }, 400
        category.name = str(name).strip()

    if icon is not None:
        category.icon = _normalize_icon(icon)

    if name is None and icon is None:
        return {
            "success": False,
            "message": "Provide name and/or icon to update",
            "data": None
        }, 400

    try:
        db.session.commit()
        return {
            "success": True,
            "message": "Category updated successfully",
            "data": category.to_dict()
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to update category: {str(e)}",
            "data": None
        }, 500

@category_bp.route('/<int:category_id>', methods=['DELETE'])
@subscription_required
def delete_category(category_id):
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    category = Category.query.filter_by(id=category_id, restaurant_id=restaurant.id).first()
    if not category:
        return {
            "success": False,
            "message": "Category not found or access denied",
            "data": None
        }, 404

    try:
        db.session.delete(category)
        db.session.commit()
        return {
            "success": True,
            "message": "Category and all its menu items deleted successfully",
            "data": None
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to delete category: {str(e)}",
            "data": None
        }, 500

@category_bp.route('/reorder', methods=['PUT'])
@subscription_required
def reorder_categories():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    data = request.get_json() or {}
    category_ids = data.get('ordered_ids', [])
    if not isinstance(category_ids, list):
        return {
            "success": False,
            "message": "ordered_ids parameter must be a list of integers",
            "data": None
        }, 400

    try:
        # Fetch categories belonging to the restaurant
        categories = Category.query.filter_by(restaurant_id=restaurant.id).all()
        category_map = {c.id: c for c in categories}

        # Update display order based on index of the passed list
        for index, cid in enumerate(category_ids):
            if cid in category_map:
                category_map[cid].display_order = index

        db.session.commit()
        
        # Return categories sorted by display order
        sorted_categories = sorted(categories, key=lambda c: c.display_order)
        return {
            "success": True,
            "message": "Categories reordered successfully",
            "data": [c.to_dict() for c in sorted_categories]
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to reorder categories: {str(e)}",
            "data": None
        }, 500

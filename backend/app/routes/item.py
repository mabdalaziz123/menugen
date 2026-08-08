import os
import time
from flask import Blueprint, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from decimal import Decimal
from app.models import db, Category, MenuItem
from app.models.menu_item import DISCOUNT_TYPES
from app.routes.subscription_middleware import subscription_required


item_bp = Blueprint('item', __name__)


def _apply_discount_fields(item, data, price: Decimal):
    """Parse discount from request; keeps original price unchanged."""
    if 'discount_type' not in data and 'discount_value' not in data and 'discount_enabled' not in data:
        return None

    enabled = str(data.get('discount_enabled', 'true')).lower() in ('true', '1', 'yes')
    dtype = (data.get('discount_type') or '').strip().lower()
    dval_raw = data.get('discount_value')

    if not enabled or dtype in ('', 'none', 'null'):
        item.discount_type = None
        item.discount_value = None
        return None

    if dtype not in DISCOUNT_TYPES:
        return "نوع الخصم غير صالح (percent أو fixed)"

    try:
        dval = Decimal(str(dval_raw))
    except Exception:
        return "قيمة الخصم يجب أن تكون رقماً"

    if dval <= 0:
        return "قيمة الخصم يجب أن تكون أكبر من صفر"

    if dtype == 'percent' and dval > Decimal('100'):
        return "نسبة الخصم لا يمكن أن تتجاوز 100%"

    if dtype == 'fixed' and dval >= price:
        return "مبلغ الخصم يجب أن يكون أقل من السعر الأصلي"

    item.discount_type = dtype
    item.discount_value = dval
    return None

@item_bp.route('/categories/<int:category_id>/items', methods=['GET'])
@subscription_required
def get_items(category_id):
    user_id = get_jwt_identity()
    
    # Check if category exists and belongs to the authorized user's restaurant
    category = Category.query.filter_by(id=category_id).first()
    if not category or category.restaurant.user_id != int(user_id):
        return {
            "success": False,
            "message": "Category not found or access denied",
            "data": None
        }, 404

    items = MenuItem.query.filter_by(category_id=category_id).order_by(MenuItem.display_order).all()
    return {
        "success": True,
        "message": "Menu items retrieved successfully",
        "data": [item.to_dict() for item in items]
    }, 200

@item_bp.route('/categories/<int:category_id>/items', methods=['POST'])
@subscription_required
def create_item(category_id):
    user_id = get_jwt_identity()
    category = Category.query.filter_by(id=category_id).first()
    if not category or category.restaurant.user_id != int(user_id):
        return {
            "success": False,
            "message": "Category not found or access denied",
            "data": None
        }, 404

    # Support both multipart form-data (for image uploads) and standard application/json
    if request.content_type and 'multipart/form-data' in request.content_type:
        data = request.form
    else:
        data = request.get_json() or {}

    name = data.get('name')
    description = data.get('description', '')
    price_val = data.get('price')
    is_available_str = data.get('is_available', 'true')

    if not name or not name.strip():
        return {
            "success": False,
            "message": "Item name is required",
            "data": None
        }, 400
    if price_val is None:
        return {
            "success": False,
            "message": "Item price is required",
            "data": None
        }, 400

    try:
        price = Decimal(str(price_val))
    except Exception:
        return {
            "success": False,
            "message": "Price must be a valid numeric value",
            "data": None
        }, 400

    is_available = str(is_available_str).lower() in ('true', '1', 'yes')
    is_featured_str = data.get('is_featured', 'false')
    is_featured = str(is_featured_str).lower() in ('true', '1', 'yes')

    # Handle menu item image upload
    image_url = None
    if 'image' in request.files:
        file = request.files['image']
        if file and file.filename != '':
            def allowed_file(filename):
                return '.' in filename and filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

            if allowed_file(file.filename):
                ext = file.filename.rsplit('.', 1)[1].lower()
                filename = secure_filename(f"item_{category.restaurant.slug}_{int(time.time())}.{ext}")
                filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                file.save(filepath)
                image_url = f"/uploads/{filename}"

    try:
        # Determine the display order for the new menu item
        max_item = MenuItem.query.filter_by(category_id=category_id).order_by(MenuItem.display_order.desc()).first()
        next_order = (max_item.display_order + 1) if max_item else 0

        item = MenuItem(
            category_id=category_id,
            name=name.strip(),
            description=description,
            price=price,
            image_url=image_url,
            is_available=is_available,
            is_featured=is_featured,
            display_order=next_order
        )

        discount_err = _apply_discount_fields(item, data, price)
        if discount_err:
            return {"success": False, "message": discount_err, "data": None}, 400

        db.session.add(item)
        db.session.commit()

        return {
            "success": True,
            "message": "Menu item added successfully",
            "data": item.to_dict()
        }, 201
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to create menu item: {str(e)}",
            "data": None
        }, 500

@item_bp.route('/items/<int:item_id>', methods=['PUT'])
@subscription_required
def update_item(item_id):
    user_id = get_jwt_identity()
    item = MenuItem.query.filter_by(id=item_id).first()
    if not item or item.category.restaurant.user_id != int(user_id):
        return {
            "success": False,
            "message": "Menu item not found or access denied",
            "data": None
        }, 404

    # Support form-data and json
    if request.content_type and 'multipart/form-data' in request.content_type:
        data = request.form
    else:
        data = request.get_json() or {}

    name = data.get('name')
    description = data.get('description')
    price_val = data.get('price')
    is_available_str = data.get('is_available')
    is_featured_str = data.get('is_featured')

    try:
        if name is not None:
            if not name.strip():
                return {
                    "success": False,
                    "message": "Item name cannot be blank",
                    "data": None
                }, 400
            item.name = name.strip()

        if description is not None:
            item.description = description

        if price_val is not None:
            try:
                item.price = Decimal(str(price_val))
            except Exception:
                return {
                    "success": False,
                    "message": "Price must be a valid numeric value",
                    "data": None
                }, 400

        if is_available_str is not None:
            item.is_available = str(is_available_str).lower() in ('true', '1', 'yes')

        if is_featured_str is not None:
            item.is_featured = str(is_featured_str).lower() in ('true', '1', 'yes')

        discount_err = _apply_discount_fields(item, data, Decimal(str(item.price)))
        if discount_err:
            return {"success": False, "message": discount_err, "data": None}, 400

        # Handle menu item image updates
        if 'image' in request.files:
            file = request.files['image']
            if file and file.filename != '':
                def allowed_file(filename):
                    return '.' in filename and filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

                if allowed_file(file.filename):
                    ext = file.filename.rsplit('.', 1)[1].lower()
                    filename = secure_filename(f"item_{item.category.restaurant.slug}_{int(time.time())}.{ext}")
                    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                    file.save(filepath)
                    item.image_url = f"/uploads/{filename}"

        db.session.commit()
        return {
            "success": True,
            "message": "Menu item updated successfully",
            "data": item.to_dict()
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to update menu item: {str(e)}",
            "data": None
        }, 500

@item_bp.route('/items/<int:item_id>', methods=['DELETE'])
@subscription_required
def delete_item(item_id):
    user_id = get_jwt_identity()
    item = MenuItem.query.filter_by(id=item_id).first()
    if not item or item.category.restaurant.user_id != int(user_id):
        return {
            "success": False,
            "message": "Menu item not found or access denied",
            "data": None
        }, 404

    try:
        db.session.delete(item)
        db.session.commit()
        return {
            "success": True,
            "message": "Menu item deleted successfully",
            "data": None
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to delete menu item: {str(e)}",
            "data": None
        }, 500

@item_bp.route('/items/reorder', methods=['PUT'])
@subscription_required
def reorder_items():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    category_id = data.get('category_id')
    item_ids = data.get('ordered_ids', [])

    if not category_id:
        return {
            "success": False,
            "message": "category_id is required for reordering",
            "data": None
        }, 400
    if not isinstance(item_ids, list):
        return {
            "success": False,
            "message": "ordered_ids parameter must be a list of integers",
            "data": None
        }, 400

    category = Category.query.filter_by(id=category_id).first()
    if not category or category.restaurant.user_id != int(user_id):
        return {
            "success": False,
            "message": "Category not found or access denied",
            "data": None
        }, 404

    try:
        items = MenuItem.query.filter_by(category_id=category_id).all()
        item_map = {item.id: item for item in items}

        # Update display order based on ordered list index
        for index, iid in enumerate(item_ids):
            if iid in item_map:
                item_map[iid].display_order = index

        db.session.commit()
        
        sorted_items = sorted(items, key=lambda i: i.display_order)
        return {
            "success": True,
            "message": "Menu items reordered successfully",
            "data": [item.to_dict() for item in sorted_items]
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to reorder menu items: {str(e)}",
            "data": None
        }, 500

import os
import time
from flask import Blueprint, request, current_app, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
import qrcode
from io import BytesIO
from app.models import db, Restaurant
from app.routes.subscription_middleware import subscription_required


restaurant_bp = Blueprint('restaurant', __name__)

@restaurant_bp.route('/profile', methods=['PUT'])
@subscription_required
def update_profile():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    data = request.get_json() or {}

    try:
        if 'name' in data:
            name = (data.get('name') or '').strip()
            if not name:
                return {
                    "success": False,
                    "message": "Restaurant name is required",
                    "data": None
                }, 400
            restaurant.name = name

        if 'phone' in data:
            restaurant.phone = (data.get('phone') or '').strip() or None
        if 'whatsapp' in data:
            restaurant.whatsapp = (data.get('whatsapp') or '').strip() or None
        if 'address' in data:
            restaurant.address = (data.get('address') or '').strip() or None
        if 'hours' in data:
            restaurant.hours = (data.get('hours') or '').strip() or None
        if 'description' in data:
            restaurant.description = (data.get('description') or '').strip() or None
        if 'accent_color' in data:
            color = (data.get('accent_color') or '').strip()
            if color and not color.startswith('#'):
                color = f'#{color}'
            restaurant.accent_color = color or '#d97706'
        restaurant.currency = 'SYP'

        db.session.commit()

        return {
            "success": True,
            "message": "Restaurant profile updated successfully",
            "data": restaurant.to_dict()
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to update profile: {str(e)}",
            "data": None
        }, 500


def _save_restaurant_image(restaurant, file, prefix):
    """Save uploaded image and return web path."""
    if file.filename == '':
        return None, "No selected image file"

    def allowed_file(filename):
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

    if not allowed_file(file.filename):
        return None, "Invalid file format. Supported formats: PNG, JPG, JPEG, GIF, WEBP"

    ext = file.filename.rsplit('.', 1)[1].lower()
    filename = secure_filename(f"{prefix}_{restaurant.slug}_{int(time.time())}.{ext}")
    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)
    return f"/uploads/{filename}", None

@restaurant_bp.route('/logo', methods=['POST'])
@subscription_required
def upload_logo():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    if 'logo' not in request.files:
        return {
            "success": False,
            "message": "No image file provided under key 'logo'",
            "data": None
        }, 400

    file = request.files['logo']
    if file.filename == '':
        return {
            "success": False,
            "message": "No selected image file",
            "data": None
        }, 400

    try:
        url, err = _save_restaurant_image(restaurant, file, 'logo')
        if err:
            return {"success": False, "message": err, "data": None}, 400

        restaurant.logo_url = url
        db.session.commit()

        return {
            "success": True,
            "message": "Logo image uploaded successfully",
            "data": restaurant.to_dict()
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to save logo image: {str(e)}",
            "data": None
        }, 500


@restaurant_bp.route('/cover', methods=['POST'])
@subscription_required
def upload_cover():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found for user",
            "data": None
        }, 404

    if 'cover' not in request.files:
        return {
            "success": False,
            "message": "No image file provided under key 'cover'",
            "data": None
        }, 400

    file = request.files['cover']
    if file.filename == '':
        return {
            "success": False,
            "message": "No selected image file",
            "data": None
        }, 400

    try:
        url, err = _save_restaurant_image(restaurant, file, 'cover')
        if err:
            return {"success": False, "message": err, "data": None}, 400

        restaurant.cover_url = url
        db.session.commit()

        return {
            "success": True,
            "message": "Cover image uploaded successfully",
            "data": restaurant.to_dict()
        }, 200
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"Failed to save cover image: {str(e)}",
            "data": None
        }, 500

@restaurant_bp.route('/qrcode', methods=['GET'])
@subscription_required
def get_qrcode():
    user_id = get_jwt_identity()
    restaurant = Restaurant.query.filter_by(user_id=user_id).first()
    if not restaurant:
        return {
            "success": False,
            "message": "Restaurant profile not found",
            "data": None
        }, 404

    try:
        # Determine the host of the frontend (falling back to standard local Vite dev host)
        frontend_host = request.args.get('origin') or request.headers.get('Referer')
        if frontend_host:
            # Strip trailing slash if present
            frontend_host = frontend_host.rstrip('/')
            # Extract just protocol + host if Referer is a deep URL
            from urllib.parse import urlparse
            parsed = urlparse(frontend_host)
            frontend_host = f"{parsed.scheme}://{parsed.netloc}"
        else:
            frontend_host = "http://localhost:5173"

        # Build public URL pointing to /menu/<slug>
        qr_url = f"{frontend_host}/menu/{restaurant.slug}"

        # Generate standard black & white high density QR Code
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=4
        )
        qr.add_data(qr_url)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")
        
        # Save image object to memory stream and serve
        img_buffer = BytesIO()
        img.save(img_buffer, 'PNG')
        img_buffer.seek(0)

        return send_file(img_buffer, mimetype='image/png')
    except Exception as e:
        return {
            "success": False,
            "message": f"Failed to generate QR code stream: {str(e)}",
            "data": None
        }, 500

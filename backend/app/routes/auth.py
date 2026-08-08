from flask import Blueprint, request
from flask_jwt_extended import create_access_token
from app.models import db, User, Restaurant, Subscription

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    restaurant_name = data.get('restaurant_name')

    if not all([name, email, password, restaurant_name]):
        return {
            "success": False,
            "message": "يرجى تعبئة جميع الحقول المطلوبة (الاسم، البريد، كلمة المرور، اسم المطعم).",
            "data": None
        }, 400

    # Ensure user does not already exist
    if User.query.filter_by(email=email).first():
        return {
            "success": False,
            "message": "يوجد حساب مسجّل بهذا البريد الإلكتروني مسبقاً.",
            "data": None
        }, 400

    try:
        # Create User entry
        user = User(name=name, email=email)
        user.set_password(password)
        db.session.add(user)
        db.session.flush()  # Obtain user ID to link with restaurant

        # Create Restaurant profile
        slug = Restaurant.generate_slug(restaurant_name)
        restaurant = Restaurant(user_id=user.id, name=restaurant_name, slug=slug)
        db.session.add(restaurant)

        # Create Subscription profile (3-day trial)
        subscription = Subscription.create_trial(user.id)
        db.session.add(subscription)

        db.session.commit()

        # Issue JWT Access Token
        access_token = create_access_token(identity=str(user.id))

        return {
            "success": True,
            "message": "تم إنشاء الحساب ومطعمك بنجاح.",
            "data": {
                "access_token": access_token,
                "user": user.to_dict(),
                "restaurant": restaurant.to_dict()
            }
        }, 201
    except Exception as e:
        db.session.rollback()
        return {
            "success": False,
            "message": f"فشل التسجيل بسبب خطأ في الخادم: {str(e)}",
            "data": None
        }, 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return {
            "success": False,
            "message": "البريد الإلكتروني وكلمة المرور مطلوبان.",
            "data": None
        }, 400

    print(f"[AUTH_DEBUG] Login attempt for email: '{email}'")
    user = User.query.filter_by(email=email).first()
    if not user:
        print(f"[AUTH_DEBUG] User with email '{email}' NOT found in database.")
        return {
            "success": False,
            "message": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
            "data": None
        }, 401

    is_correct = user.check_password(password)
    print(f"[AUTH_DEBUG] User '{email}' found. Password correct: {is_correct}")
    if not is_correct:
        return {
            "success": False,
            "message": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
            "data": None
        }, 401

    restaurant = Restaurant.query.filter_by(user_id=user.id).first()
    access_token = create_access_token(identity=str(user.id))

    return {
        "success": True,
        "message": "تم تسجيل الدخول بنجاح.",
        "data": {
            "access_token": access_token,
            "user": user.to_dict(),
            "restaurant": restaurant.to_dict() if restaurant else None
        }
    }, 200

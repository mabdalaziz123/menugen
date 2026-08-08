from flask import Blueprint, request, current_app
from flask_jwt_extended import jwt_required
from app.models import db, User, Restaurant, Subscription, SystemSetting
from app.routes.admin_middleware import admin_required
from app.services.shamcash_service import ShamCashService
from datetime import datetime, timedelta
import os
import time
from werkzeug.utils import secure_filename
from decimal import Decimal
import logging

logger = logging.getLogger(__name__)

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/stats', methods=['GET'])
@admin_required
def get_stats():
    """جلب إحصائيات عامة للمنصة للمسؤول"""
    try:
        total_merchants = User.query.filter_by(is_admin=False).count()
        
        # Subscription distributions
        active_count = Subscription.query.filter_by(status='active').count()
        trial_count = Subscription.query.filter_by(status='trial').count()
        grace_count = Subscription.query.filter_by(status='grace').count()
        expired_count = Subscription.query.filter_by(status='expired').count()
        
        # Calculate total revenue
        # Sum of all amount_paid in subscriptions
        total_revenue_query = db.session.query(db.func.sum(Subscription.amount_paid)).scalar()
        total_revenue = float(total_revenue_query) if total_revenue_query else 0.0

        return {
            "success": True,
            "message": "تم جلب الإحصائيات بنجاح",
            "data": {
                "total_merchants": total_merchants,
                "revenue": total_revenue,
                "subscriptions": {
                    "active": active_count,
                    "trial": trial_count,
                    "grace": grace_count,
                    "expired": expired_count
                }
            }
        }, 200
    except Exception as e:
        logger.exception("Failed to get admin stats")
        return {"success": False, "message": f"حدث خطأ أثناء جلب الإحصائيات: {str(e)}"}, 500

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    """جلب قائمة بكل التجار ومطاعمهم واشتراكاتهم"""
    try:
        users = User.query.filter_by(is_admin=False).order_by(User.created_at.desc()).all()
        
        users_list = []
        for u in users:
            r = u.restaurant
            sub = u.subscription
            
            # Recompute status before listing just in case it expired
            if sub:
                sub.compute_status()
            
            users_list.append({
                'id': u.id,
                'name': u.name,
                'email': u.email,
                'created_at': u.created_at.isoformat(),
                'restaurant': r.to_dict() if r else None,
                'subscription': sub.to_dict() if sub else None
            })
            
        # Commit any auto-computed status updates
        db.session.commit()
            
        return {
            "success": True,
            "message": "تم جلب قائمة التجار بنجاح",
            "data": users_list
        }, 200
    except Exception as e:
        logger.exception("Failed to get user list")
        return {"success": False, "message": f"حدث خطأ أثناء جلب المستخدمين: {str(e)}"}, 500

@admin_bp.route('/users/<int:merchant_id>/subscription', methods=['PUT'])
@admin_required
def update_user_subscription(merchant_id):
    """تعديل اشتراك التاجر يدوياً (تفعيل أو تمديد فترة تجريبية)"""
    user = User.query.get(merchant_id)
    if not user or user.is_admin:
        return {"success": False, "message": "التاجر غير موجود"}, 404
        
    sub = user.subscription
    if not sub:
        # Create subscription if missing
        sub = Subscription.create_trial(user.id)
        db.session.add(sub)
        
    data = request.get_json() or {}
    action = data.get('action') # 'activate' or 'extend_trial'
    
    try:
        if action == 'activate':
            # Manual activation by Admin
            sub.mark_paid(
                payment_ref=f"MANUAL_ADMIN_{datetime.utcnow().strftime('%Y%m%d%H%M')}",
                amount=30.00
            )
            db.session.commit()
            return {
                "success": True,
                "message": "تم تفعيل الحساب يدوياً بنجاح.",
                "data": sub.to_dict()
            }, 200
            
        elif action == 'extend_trial':
            days = int(data.get('days', 3))
            # Move trial end out from now
            sub.trial_ends_at = datetime.utcnow() + timedelta(days=days)
            sub.grace_ends_at = sub.trial_ends_at + timedelta(days=7)
            sub.paid_at = None
            sub.payment_ref = None
            sub.amount_paid = None
            sub.compute_status()
            
            db.session.commit()
            return {
                "success": True,
                "message": f"تم تمديد الفترة التجريبية بمقدار {days} أيام.",
                "data": sub.to_dict()
            }, 200
            
        else:
            return {"success": False, "message": "إجراء غير معروف. استخدم 'activate' أو 'extend_trial'."}, 400
            
    except Exception as e:
        db.session.rollback()
        logger.exception("Failed to update subscription manually")
        return {"success": False, "message": f"فشل تحديث الاشتراك: {str(e)}"}, 500

@admin_bp.route('/users/<int:merchant_id>', methods=['DELETE'])
@admin_required
def delete_user(merchant_id):
    """حذف حساب تاجر بالكامل"""
    user = User.query.get(merchant_id)
    if not user or user.is_admin:
        return {"success": False, "message": "التاجر غير موجود"}, 404
        
    try:
        logger.info(f"Admin is deleting merchant account: {user.email}")
        db.session.delete(user)
        db.session.commit()
        return {
            "success": True,
            "message": "تم حذف حساب التاجر وجميع بياناته بنجاح."
        }, 200
    except Exception as e:
        db.session.rollback()
        logger.exception("Failed to delete user manually")
        return {"success": False, "message": f"فشل حذف الحساب: {str(e)}"}, 500

@admin_bp.route('/shamcash-transactions', methods=['GET'])
@admin_required
def get_shamcash_transactions():
    """جلب سجل الحوالات مباشرة من حساب ShamCash للمطابقة اليدوية"""
    limit = request.args.get('limit', 50, type=int)
    start_at = request.args.get('start_at')
    
    result = ShamCashService.get_transactions(start_at=start_at, limit=limit)
    if result["status"] != "success":
        return {
            "success": False,
            "message": result["message"]
        }, 400
        
    return {
        "success": True,
        "message": "تم جلب المعاملات بنجاح من ShamCash API",
        "data": result["data"]
    }, 200

@admin_bp.route('/settings/payment', methods=['GET'])
@admin_required
def get_payment_settings():
    """جلب إعدادات الدفع الحالية للمشرف"""
    try:
        amount = SystemSetting.get('payment_amount', '30.00')
        account_id = SystemSetting.get('payment_account_id', '')
        barcode_url = SystemSetting.get('payment_barcode_url', '')
        return {
            "success": True,
            "message": "تم جلب إعدادات الدفع بنجاح",
            "data": {
                "amount": float(amount),
                "shamcash_account_id": account_id,
                "payment_barcode_url": barcode_url
            }
        }, 200
    except Exception as e:
        logger.exception("Failed to get payment settings")
        return {"success": False, "message": f"حدث خطأ أثناء جلب إعدادات الدفع: {str(e)}"}, 500

@admin_bp.route('/settings/payment', methods=['PUT'])
@admin_required
def update_payment_settings():
    """تحديث إعدادات الدفع وتحميل باركود الدفع"""
    try:
        barcode_url = SystemSetting.get('payment_barcode_url', '')
        if 'barcode' in request.files:
            file = request.files['barcode']
            if file.filename != '':
                def allowed_file(filename):
                    return '.' in filename and filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']
                if not allowed_file(file.filename):
                    return {"success": False, "message": "صيغة الملف غير مدعومة. الصيغ المتاحة: PNG, JPG, JPEG, GIF, WEBP"}, 400
                
                ext = file.filename.rsplit('.', 1)[1].lower()
                filename = secure_filename(f"payment_qr_{int(time.time())}.{ext}")
                filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                file.save(filepath)
                barcode_url = f"/uploads/{filename}"
                SystemSetting.set('payment_barcode_url', barcode_url)

        if request.is_json:
            data = request.get_json() or {}
            amount = data.get('amount')
            account_id = data.get('shamcash_account_id')
        else:
            amount = request.form.get('amount')
            account_id = request.form.get('shamcash_account_id')

        if amount is not None:
            SystemSetting.set('payment_amount', str(amount))
        if account_id is not None:
            SystemSetting.set('payment_account_id', str(account_id))

        db.session.commit()

        return {
            "success": True,
            "message": "تم تحديث إعدادات الدفع بنجاح",
            "data": {
                "amount": float(SystemSetting.get('payment_amount', '30.00')),
                "shamcash_account_id": SystemSetting.get('payment_account_id', ''),
                "payment_barcode_url": SystemSetting.get('payment_barcode_url', '')
            }
        }, 200
    except Exception as e:
        db.session.rollback()
        logger.exception("Failed to update payment settings")
        return {"success": False, "message": f"حدث خطأ أثناء تحديث إعدادات الدفع: {str(e)}"}, 500


from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, User, Subscription, SystemSetting
from app.services.shamcash_service import ShamCashService
from flask import current_app
from decimal import Decimal
import logging

logger = logging.getLogger(__name__)

subscription_bp = Blueprint('subscription', __name__)

@subscription_bp.route('/status', methods=['GET'])
@jwt_required()
def get_status():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return {"success": False, "message": "المستخدم غير موجود", "data": None}, 404
        
    sub = user.subscription
    if not sub:
        # Create trial if missing
        sub = Subscription.create_trial(user.id)
        db.session.add(sub)
        db.session.commit()
    else:
        sub.compute_status()
        db.session.commit()
        
    return {
        "success": True,
        "message": "تم جلب حالة الاشتراك بنجاح",
        "data": sub.to_dict()
    }, 200

@subscription_bp.route('/verify', methods=['POST'])
@jwt_required()
def verify_payment():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return {"success": False, "message": "المستخدم غير موجود", "data": None}, 404
        
    sub = user.subscription
    if not sub:
        return {"success": False, "message": "لا يوجد سجل اشتراك لهذا المستخدم", "data": None}, 404
        
    if sub.compute_status() == 'active':
        return {
            "success": True,
            "message": "الحساب مفعل بالفعل ومسجل كمدفوع.",
            "data": sub.to_dict()
        }, 200
        
    data = request.get_json() or {}
    transaction_ref = data.get('transaction_ref')
    
    # We require a transaction reference to make sure we don't accidentally match another user's transfer.
    if not transaction_ref or not str(transaction_ref).strip():
        return {
            "success": False,
            "message": "يرجى تزويدنا برقم التحويل الخاص بالعملية للتحقق.",
            "data": None
        }, 400
        
    transaction_ref = str(transaction_ref).strip()
    
    # Check if this transaction_ref has already been used by someone else
    existing = Subscription.query.filter(
        Subscription.payment_ref == transaction_ref,
        Subscription.user_id != user.id
    ).first()
    
    if existing:
        return {
            "success": False,
            "message": "رقم التحويل هذا تم استخدامه مسبقاً لتفعيل حساب آخر.",
            "data": None
        }, 400

    db_amount = SystemSetting.get('payment_amount')
    expected_amount = Decimal(db_amount) if db_amount else current_app.config.get('SUBSCRIPTION_AMOUNT', Decimal('30.00'))
    
    logger.info(f"User {user.email} checking payment ref {transaction_ref} for amount {expected_amount}")
    
    is_verified, tx_or_err = ShamCashService.verify_payment(
        user_created_at=user.created_at,
        expected_amount=expected_amount,
        transaction_ref=transaction_ref
    )
    
    if not is_verified:
        err_msg = tx_or_err.get("error", "فشل التحقق من الدفعة. يرجى التأكد من إرسال القيمة الصحيحة ورقم التحويل.")
        return {
            "success": False,
            "message": err_msg,
            "data": None
        }, 400
        
    # Mark paid
    try:
        sub.mark_paid(transaction_ref, expected_amount)
        db.session.commit()
        
        return {
            "success": True,
            "message": "تم التحقق من عملية الدفع بنجاح! تم تفعيل حسابك.",
            "data": sub.to_dict()
        }, 200
    except Exception as e:
        db.session.rollback()
        logger.exception("Error updating subscription status to paid")
        return {
            "success": False,
            "message": f"فشل تحديث حالة الاشتراك في قاعدة البيانات: {str(e)}",
            "data": None
        }, 500

@subscription_bp.route('/payment-info', methods=['GET'])
@jwt_required()
def get_payment_info():
    """Returns subscription price and receiver account info"""
    return {
        "success": True,
        "message": "تم جلب معلومات الدفع",
        "data": {
            "amount": float(SystemSetting.get('payment_amount', current_app.config.get('SUBSCRIPTION_AMOUNT', 30.00))),
            "currency": "USD",
            "shamcash_account_id": SystemSetting.get('payment_account_id', current_app.config.get('SHAMCASH_ACCOUNT_ID', '')),
            "payment_barcode_url": SystemSetting.get('payment_barcode_url', '')
        }
    }, 200

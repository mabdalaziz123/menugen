from functools import wraps
from flask import g
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.models import db, User, Subscription
from datetime import datetime

def subscription_required(f):
    """
    Decorator to ensure the user has an active, trial, or grace subscription.
    Blocks access (returns 403) if the subscription is expired.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Ensure JWT is verified
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        
        user = User.query.get(int(user_id))
        if not user:
            return {"success": False, "message": "المستخدم غير موجود", "data": None}, 404
            
        sub = user.subscription
        if not sub:
            # If for some reason they don't have a subscription record, create a trial now
            sub = Subscription.create_trial(user.id)
            db.session.add(sub)
            db.session.commit()
            
        # Compute and check status
        status = sub.compute_status()
        db.session.commit()  # Save potential status transition (e.g. trial -> grace -> expired)
        
        if status == 'expired':
            return {
                "success": False,
                "code": "SUBSCRIPTION_UNAVAILABLE",
                "message": "انتهت الفترة التجريبية وفترة السماح. يرجى إتمام عملية الدفع ($30) لتفعيل الحساب واستعادة الوصول.",
                "data": {
                    "status": "expired",
                    "trial_ends_at": sub.trial_ends_at.isoformat(),
                    "grace_ends_at": sub.grace_ends_at.isoformat()
                }
            }, 403
            
        return f(*args, **kwargs)
        
    return decorated_function

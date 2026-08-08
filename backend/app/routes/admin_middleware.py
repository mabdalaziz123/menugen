from functools import wraps
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.models import User

def admin_required(f):
    """
    Decorator to restrict access to super-admins only (is_admin == True).
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Ensure JWT is verified
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        
        user = User.query.get(int(user_id))
        if not user or not user.is_admin:
            return {
                "success": False,
                "message": "عذراً، هذا المسار مخصص لمدير المنصة فقط."
            }, 403
            
        return f(*args, **kwargs)
        
    return decorated_function

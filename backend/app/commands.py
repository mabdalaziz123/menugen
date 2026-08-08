import click
from flask.cli import with_appcontext
from datetime import datetime
from app.models import db, User, Subscription
import logging

logger = logging.getLogger(__name__)

def register_commands(app):
    @app.cli.command("cleanup-expired-users")
    @with_appcontext
    def cleanup_expired_users():
        """حذف الحسابات التي انتهت فترة السماح لها دون إتمام الدفع"""
        now = datetime.utcnow()
        logger.info(f"Running cleanup-expired-users task at {now}")
        
        # Query subscriptions where grace_ends_at is in the past, and paid_at is null
        expired_subs = Subscription.query.filter(
            Subscription.grace_ends_at < now,
            Subscription.paid_at.is_(None)
        ).all()
        
        count = 0
        for sub in expired_subs:
            user = User.query.get(sub.user_id)
            if user:
                logger.info(f"Deleting user {user.email} due to expired subscription (grace period ended at {sub.grace_ends_at})")
                db.session.delete(user)
                count += 1
                
        if count > 0:
            db.session.commit()
            click.echo(f"Successfully deleted {count} expired user accounts.")
        else:
            click.echo("No expired accounts found for cleanup.")

    @app.cli.command("promote-admin")
    @click.argument("email")
    @with_appcontext
    def promote_admin(email):
        """ترقية مستخدم إلى رتبة مسؤول (Super Admin)"""
        user = User.query.filter_by(email=email).first()
        if not user:
            click.echo(f"المستخدم '{email}' غير موجود في قاعدة البيانات.")
            return
            
        user.is_admin = True
        db.session.commit()
        click.echo(f"تمت ترقية المستخدم '{email}' إلى رتبة مسؤول بنجاح.")

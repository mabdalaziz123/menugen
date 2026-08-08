from datetime import datetime, timedelta
from decimal import Decimal
from . import db


# Subscription lifecycle constants
TRIAL_DAYS = 3
GRACE_DAYS = 7


class Subscription(db.Model):
    __tablename__ = 'subscriptions'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    status = db.Column(db.String(20), nullable=False, default='trial')  # trial, grace, active, expired
    trial_ends_at = db.Column(db.DateTime, nullable=False)
    grace_ends_at = db.Column(db.DateTime, nullable=False)
    paid_at = db.Column(db.DateTime, nullable=True)
    payment_ref = db.Column(db.String(100), nullable=True)  # ShamCash transaction ID
    amount_paid = db.Column(db.Numeric(10, 2), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship
    user = db.relationship('User', back_populates='subscription')

    @staticmethod
    def create_trial(user_id):
        """Create a new trial subscription for a freshly registered user."""
        now = datetime.utcnow()
        trial_end = now + timedelta(days=TRIAL_DAYS)
        grace_end = trial_end + timedelta(days=GRACE_DAYS)

        sub = Subscription(
            user_id=user_id,
            status='trial',
            trial_ends_at=trial_end,
            grace_ends_at=grace_end,
        )
        return sub

    def compute_status(self):
        """Recompute status based on current time. Returns the updated status string."""
        now = datetime.utcnow()
        
        # If paid, active for 1 year (365 days)
        if self.paid_at is not None:
            if now <= self.paid_at + timedelta(days=365):
                self.status = 'active'
            else:
                self.status = 'expired'
            return self.status

        if now <= self.trial_ends_at:
            self.status = 'trial'
        elif now <= self.grace_ends_at:
            self.status = 'grace'
        else:
            self.status = 'expired'

        return self.status

    def mark_paid(self, payment_ref, amount):
        """Mark subscription as paid."""
        self.paid_at = datetime.utcnow()
        self.payment_ref = payment_ref
        self.amount_paid = Decimal(str(amount))
        self.status = 'active'

    def time_remaining(self):
        """Return timedelta until the relevant deadline (trial end, grace end, or paid subscription end)."""
        now = datetime.utcnow()
        if self.paid_at:
            expiration_date = self.paid_at + timedelta(days=365)
            if now <= expiration_date:
                return expiration_date - now
            else:
                return timedelta(0)

        if now <= self.trial_ends_at:
            return self.trial_ends_at - now
        elif now <= self.grace_ends_at:
            return self.grace_ends_at - now
        else:
            return timedelta(0)

    def to_dict(self):
        self.compute_status()
        remaining = self.time_remaining()

        return {
            'id': self.id,
            'user_id': self.user_id,
            'status': self.status,
            'trial_ends_at': self.trial_ends_at.isoformat() if self.trial_ends_at else None,
            'grace_ends_at': self.grace_ends_at.isoformat() if self.grace_ends_at else None,
            'paid_at': self.paid_at.isoformat() if self.paid_at else None,
            'payment_ref': self.payment_ref,
            'amount_paid': float(self.amount_paid) if self.amount_paid else None,
            'remaining_seconds': int(remaining.total_seconds()) if remaining else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'expires_at': (self.paid_at + timedelta(days=365)).isoformat() if self.paid_at else None,
        }

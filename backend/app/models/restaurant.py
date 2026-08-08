from datetime import datetime
import re
import uuid
from . import db

class Restaurant(db.Model):
    __tablename__ = 'restaurants'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    logo_url = db.Column(db.String(500), nullable=True)
    cover_url = db.Column(db.String(500), nullable=True)
    slug = db.Column(db.String(100), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(30), nullable=True)
    whatsapp = db.Column(db.String(30), nullable=True)
    address = db.Column(db.Text, nullable=True)
    hours = db.Column(db.String(200), nullable=True)
    description = db.Column(db.Text, nullable=True)
    accent_color = db.Column(db.String(20), nullable=True, default='#d97706')
    currency = db.Column(db.String(10), nullable=True, default='SYP')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    user = db.relationship('User', back_populates='restaurant')
    categories = db.relationship('Category', back_populates='restaurant', cascade="all, delete-orphan", order_by="Category.display_order")

    @staticmethod
    def generate_slug(name):
        """Generates a safe, unique URL slug from a name."""
        base_slug = re.sub(r'[^a-z0-9]+', '-', name.lower().strip())
        base_slug = re.sub(r'-+', '-', base_slug).strip('-')
        if not base_slug:
            base_slug = 'restaurant'
        unique_suffix = uuid.uuid4().hex[:6]
        return f"{base_slug}-{unique_suffix}"

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'logo_url': self.logo_url,
            'cover_url': self.cover_url,
            'slug': self.slug,
            'phone': self.phone,
            'whatsapp': self.whatsapp,
            'address': self.address,
            'hours': self.hours,
            'description': self.description,
            'accent_color': self.accent_color or '#d97706',
            'currency': self.currency or 'SYP',
            'created_at': self.created_at.isoformat()
        }

    def to_public_dict(self):
        """Public-facing restaurant profile for customer menu."""
        return {
            'name': self.name,
            'logo_url': self.logo_url,
            'cover_url': self.cover_url,
            'slug': self.slug,
            'phone': self.phone,
            'whatsapp': self.whatsapp,
            'address': self.address,
            'hours': self.hours,
            'description': self.description,
            'accent_color': self.accent_color or '#d97706',
            'currency': self.currency or 'SYP',
        }

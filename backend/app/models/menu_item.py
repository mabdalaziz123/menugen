from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from . import db

DISCOUNT_TYPES = frozenset({'percent', 'fixed'})


class MenuItem(db.Model):
    __tablename__ = 'menu_items'

    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id', ondelete='CASCADE'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    discount_type = db.Column(db.String(20), nullable=True)
    discount_value = db.Column(db.Numeric(10, 2), nullable=True)
    image_url = db.Column(db.String(500), nullable=True)
    is_available = db.Column(db.Boolean, default=True, nullable=False)
    is_featured = db.Column(db.Boolean, default=False, nullable=False)
    display_order = db.Column(db.Integer, default=0, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    category = db.relationship('Category', back_populates='items')

    def compute_final_price(self):
        """السعر بعد الخصم — السعر الأصلي يبقى في price."""
        base = Decimal(str(self.price))
        if not self.discount_type or self.discount_value is None:
            return base.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

        dtype = str(self.discount_type).lower()
        dval = Decimal(str(self.discount_value))

        if dval <= 0 or dtype not in DISCOUNT_TYPES:
            return base.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

        if dtype == 'percent':
            final = base - (base * dval / Decimal('100'))
        else:
            final = base - dval

        final = max(final, Decimal('0.01'))
        return final.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    def has_active_discount(self):
        if not self.discount_type or self.discount_value is None:
            return False
        try:
            return float(self.discount_value) > 0 and str(self.discount_type).lower() in DISCOUNT_TYPES
        except (TypeError, ValueError):
            return False

    def to_dict(self):
        final = self.compute_final_price()
        active = self.has_active_discount()
        return {
            'id': self.id,
            'category_id': self.category_id,
            'name': self.name,
            'description': self.description,
            'price': float(self.price) if isinstance(self.price, (Decimal, float)) else self.price,
            'discount_type': self.discount_type if active else None,
            'discount_value': float(self.discount_value) if active and self.discount_value is not None else None,
            'has_discount': active,
            'final_price': float(final),
            'image_url': self.image_url,
            'is_available': self.is_available,
            'is_featured': self.is_featured,
            'display_order': self.display_order,
            'created_at': self.created_at.isoformat()
        }

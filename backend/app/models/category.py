from datetime import datetime
from . import db

ALLOWED_CATEGORY_ICONS = frozenset({
    'coffee', 'utensils', 'salad', 'cake', 'wine', 'pizza', 'soup', 'icecream',
    'burger', 'fish', 'beef', 'cookie', 'croissant', 'sandwich', 'flame', 'cup_soda',
})

DEFAULT_CATEGORY_ICON = 'coffee'


class Category(db.Model):
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    restaurant_id = db.Column(db.Integer, db.ForeignKey('restaurants.id', ondelete='CASCADE'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    icon = db.Column(db.String(30), nullable=False, default=DEFAULT_CATEGORY_ICON)
    display_order = db.Column(db.Integer, default=0, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    restaurant = db.relationship('Restaurant', back_populates='categories')
    items = db.relationship('MenuItem', back_populates='category', cascade="all, delete-orphan", order_by="MenuItem.display_order")

    def to_dict(self):
        return {
            'id': self.id,
            'restaurant_id': self.restaurant_id,
            'name': self.name,
            'icon': self.icon or DEFAULT_CATEGORY_ICON,
            'display_order': self.display_order,
            'created_at': self.created_at.isoformat()
        }

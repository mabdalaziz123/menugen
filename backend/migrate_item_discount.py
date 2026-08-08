"""Add discount columns to menu_items. Run: python migrate_item_discount.py"""
from sqlalchemy import inspect, text
from app import create_app
from app.models import db

app = create_app()

def migrate():
    with app.app_context():
        inspector = inspect(db.engine)
        existing = {c['name'] for c in inspector.get_columns('menu_items')}

        if 'discount_type' not in existing:
            db.session.execute(text('ALTER TABLE menu_items ADD COLUMN discount_type VARCHAR(20)'))
            print('Added column: discount_type')
        if 'discount_value' not in existing:
            db.session.execute(text('ALTER TABLE menu_items ADD COLUMN discount_value NUMERIC(10, 2)'))
            print('Added column: discount_value')

        db.session.commit()
        print('Migration complete.')

if __name__ == '__main__':
    migrate()

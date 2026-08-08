"""Add icon column to categories. Run: python migrate_category_icon.py"""
from sqlalchemy import inspect, text
from app import create_app
from app.models import db
from app.models.category import DEFAULT_CATEGORY_ICON

app = create_app()

def migrate():
    with app.app_context():
        inspector = inspect(db.engine)
        existing = {c['name'] for c in inspector.get_columns('categories')}

        if 'icon' not in existing:
            db.session.execute(
                text(f"ALTER TABLE categories ADD COLUMN icon VARCHAR(30) DEFAULT '{DEFAULT_CATEGORY_ICON}'")
            )
            db.session.execute(
                text(f"UPDATE categories SET icon = '{DEFAULT_CATEGORY_ICON}' WHERE icon IS NULL")
            )
            print('Added column: icon')
        else:
            print('Skip (exists): icon')

        db.session.commit()
        print('Migration complete.')

if __name__ == '__main__':
    migrate()

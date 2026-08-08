"""Add new restaurant columns to an existing database. Run once: python migrate_restaurant_fields.py"""
from sqlalchemy import inspect, text
from app import create_app
from app.models import db

NEW_COLUMNS = {
    'cover_url': 'VARCHAR(500)',
    'phone': 'VARCHAR(30)',
    'whatsapp': 'VARCHAR(30)',
    'address': 'TEXT',
    'hours': 'VARCHAR(200)',
    'accent_color': "VARCHAR(20) DEFAULT '#d97706'",
    'currency': "VARCHAR(10) DEFAULT 'SYP'",
}

app = create_app()

def migrate():
    with app.app_context():
        inspector = inspect(db.engine)
        existing = {c['name'] for c in inspector.get_columns('restaurants')}

        for col_name, col_type in NEW_COLUMNS.items():
            if col_name not in existing:
                db.session.execute(text(f'ALTER TABLE restaurants ADD COLUMN {col_name} {col_type}'))
                print(f'Added column: {col_name}')
            else:
                print(f'Skip (exists): {col_name}')

        db.session.commit()
        print('Migration complete.')

if __name__ == '__main__':
    migrate()

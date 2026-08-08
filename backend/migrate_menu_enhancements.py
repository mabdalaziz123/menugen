"""Add restaurant.description and menu_items.is_featured. Run once: python migrate_menu_enhancements.py"""
from sqlalchemy import inspect, text
from app import create_app
from app.models import db

RESTAURANT_COLUMNS = {
    'description': 'TEXT',
}

MENU_ITEM_COLUMNS = {
    'is_featured': 'BOOLEAN DEFAULT FALSE NOT NULL',
}

app = create_app()


def migrate_table(table_name, columns):
    inspector = inspect(db.engine)
    existing = {c['name'] for c in inspector.get_columns(table_name)}
    for col_name, col_type in columns.items():
        if col_name not in existing:
            db.session.execute(text(f'ALTER TABLE {table_name} ADD COLUMN {col_name} {col_type}'))
            print(f'Added {table_name}.{col_name}')
        else:
            print(f'Skip (exists): {table_name}.{col_name}')


def migrate():
    with app.app_context():
        migrate_table('restaurants', RESTAURANT_COLUMNS)
        migrate_table('menu_items', MENU_ITEM_COLUMNS)
        db.session.commit()
        print('Migration complete.')


if __name__ == '__main__':
    migrate()

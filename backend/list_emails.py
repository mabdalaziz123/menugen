import sys
from app import create_app
from app.models import db, User

app = create_app()

def list_registered_users():
    with app.app_context():
        try:
            users = User.query.all()
            print("\n" + "="*50)
            print(f" Registered Users in Database ({len(users)} total):")
            print("="*50)
            for idx, user in enumerate(users, 1):
                print(f"{idx}. Name:  {user.name}")
                print(f"   Email: {user.email}")
                print(f"   Registered At: {user.created_at}")
                print("-"*50)
        except Exception as e:
            print(f"Error querying database: {e}")

if __name__ == "__main__":
    list_registered_users()

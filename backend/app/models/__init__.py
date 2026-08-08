from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# Import models so they are registered with SQLAlchemy
from .user import User
from .restaurant import Restaurant
from .category import Category
from .menu_item import MenuItem
from .subscription import Subscription
from .system_setting import SystemSetting


import os
from datetime import timedelta
from decimal import Decimal
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-flask-secret-key-1234')
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'postgresql://postgres:210302116@localhost:5432/menugen')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT Config
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'super-secret-jwt-key-menugen-2026')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=2)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
    
    # Static Uploads Config
    UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'uploads')))
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB limit
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

    # ShamCash API Config
    SHAMCASH_API_TOKEN = os.environ.get('SHAMCASH_API_TOKEN', '')
    SHAMCASH_ACCOUNT_ID = os.environ.get('SHAMCASH_ACCOUNT_ID', '')
    SHAMCASH_API_BASE = 'https://api.shamcash-api.com/v1'
    SUBSCRIPTION_AMOUNT = Decimal(os.environ.get('SUBSCRIPTION_AMOUNT', '30.00'))
    TRIAL_DAYS = int(os.environ.get('TRIAL_DAYS', '3'))
    GRACE_DAYS = int(os.environ.get('GRACE_DAYS', '7'))


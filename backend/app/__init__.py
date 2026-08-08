import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from app.config import Config
from app.models import db

migrate = Migrate()
jwt = JWTManager()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Ensure local upload directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Initialize flask extensions
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/*": {"origins": "*"}})  # Enable CORS for React integration
    jwt.init_app(app)

    # Route to serve statically uploaded logos and menu images
    @app.route('/uploads/<filename>')
    def serve_uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    # Global Error Handlers
    @app.errorhandler(400)
    def bad_request(error):
        return {"success": False, "message": str(error.description) if hasattr(error, 'description') else "Bad request", "data": None}, 400

    @app.errorhandler(401)
    def unauthorized(error):
        return {"success": False, "message": "Unauthorized access token", "data": None}, 401

    @app.errorhandler(404)
    def not_found(error):
        return {"success": False, "message": "Requested resource not found", "data": None}, 404

    @app.errorhandler(500)
    def internal_error(error):
        return {"success": False, "message": "An internal server error occurred", "data": None}, 500

    # Register route Blueprints
    from app.routes.auth import auth_bp
    from app.routes.restaurant import restaurant_bp
    from app.routes.category import category_bp
    from app.routes.item import item_bp
    from app.routes.public import public_bp
    from app.routes.subscription import subscription_bp
    from app.routes.admin import admin_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(restaurant_bp, url_prefix='/api/restaurant')
    app.register_blueprint(category_bp, url_prefix='/api/categories')
    app.register_blueprint(item_bp, url_prefix='/api')
    app.register_blueprint(public_bp, url_prefix='/api')
    app.register_blueprint(subscription_bp, url_prefix='/api/subscription')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    # توافق مع روابط QR القديمة: /menu/<slug>
    from app.routes.public import get_public_menu
    app.add_url_rule('/menu/<slug>', 'legacy_public_menu', get_public_menu, methods=['GET'])

    # Register custom CLI commands
    from app.commands import register_commands
    register_commands(app)

    return app

from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from config.config import get_config
from app.utils.logger import setup_logger
from app.routes.health import health_bp
from app.routes.users import user_bp
from app.routes.consultations import consultation_bp
from app.routes.emergencies import emergency_bp
from app.routes.hospitals import hospital_bp
from app.routes.languages import lang_bp
from app.routes.chat_sessions import chat_bp

def create_app():
    """Application factory"""
    
    # Get configuration
    config_class = get_config()
    config = config_class()
    
    # Create Flask app
    app = Flask(__name__)
    app.config.from_object(config)
    
    # Setup logging
    setup_logger(app, config)
    
    # Enable CORS - Allow all origins, methods, and headers
    CORS(app, 
         origins="*",
         allow_headers=["*"],
         methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
         supports_credentials=False)
    
    # Initialize MongoDB connection
    try:
        mongo_client = MongoClient(config.MONGO_URI, serverSelectionTimeoutMS=5000)
        mongo_client.admin.command('ping')  # Test connection
        db = mongo_client[config.MONGODB_DB_NAME]
        app.logger.info(f'Connected to MongoDB: {config.MONGODB_DB_NAME}')
    except Exception as e:
        app.logger.error(f'Failed to connect to MongoDB: {str(e)}')
        db = None
    
    # Store database reference in app context
    app.db = db
    
    # Register blueprints
    app.register_blueprint(health_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(consultation_bp)
    app.register_blueprint(emergency_bp)
    app.register_blueprint(hospital_bp)
    app.register_blueprint(lang_bp)
    app.register_blueprint(chat_bp)
    
    # Middleware to inject db into routes
    @app.before_request
    def inject_db():
        from flask import g
        g.db = app.db
    
    # Error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return {
            'error': 'Bad Request',
            'message': 'The request could not be understood by the server due to malformed syntax.',
            'status_code': 400
        }, 400

    @app.errorhandler(404)
    def not_found(error):
        return {
            'error': 'Resource Not Found',
            'message': 'The requested resource could not be found on this server.',
            'status_code': 404
        }, 404

    @app.errorhandler(422)
    def unprocessable_entity(error):
        return {
            'error': 'Unprocessable Entity',
            'message': 'The server understands the content type of the request entity, but was unable to process the contained instructions.',
            'status_code': 422
        }, 422

    @app.errorhandler(500)
    def internal_error(error):
        app.logger.error(f'Internal server error: {str(error)}')
        return {
            'error': 'Internal Server Error',
            'message': 'An unexpected error occurred on the server.',
            'status_code': 500
        }, 500
    
    app.logger.info('Flask app created successfully')
    
    return app

if __name__ == '__main__':
    app = create_app()
    config = get_config()()
    app.run(
        host=config.SERVER_HOST,
        port=config.SERVER_PORT,
        debug=config.FLASK_ENV == 'development'
    )

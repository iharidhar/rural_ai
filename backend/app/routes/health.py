from flask import Blueprint, jsonify
from datetime import datetime

health_bp = Blueprint('health', __name__, url_prefix='/api')

@health_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'RuralCareAI Backend API is running',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0'
    }), 200

@health_bp.route('/status', methods=['GET'])
def get_status():
    """Get API status"""
    return jsonify({
        'status': 'operational',
        'services': {
            'users': 'operational',
            'consultations': 'operational',
            'emergencies': 'operational',
            'hospitals': 'operational',
            'database': 'operational'
        },
        'timestamp': datetime.utcnow().isoformat()
    }), 200

from flask import Blueprint, request, jsonify, g
from ..models.emergency import Emergency
from datetime import datetime

emergency_bp = Blueprint('emergencies', __name__, url_prefix='/api/emergencies')

@emergency_bp.route('', methods=['POST'])
def create_emergency_alert():
    """Create emergency alert"""
    try:
        data = request.get_json()
        
        if 'user_id' not in data:
            return jsonify({'error': 'user_id is required'}), 400
        
        emergency_model = Emergency(g.db)
        emergency_id = emergency_model.create_emergency_alert(data)
        
        # TODO: Send notifications to nearby hospitals and emergency services
        
        return jsonify({
            'message': 'Emergency alert created',
            'emergency_id': emergency_id
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@emergency_bp.route('/<emergency_id>', methods=['GET'])
def get_emergency(emergency_id):
    """Get emergency details"""
    try:
        emergency_model = Emergency(g.db)
        emergency = emergency_model.get_emergency(emergency_id)
        
        if not emergency:
            return jsonify({'error': 'Emergency alert not found'}), 404
        
        return jsonify(emergency), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@emergency_bp.route('/active', methods=['GET'])
def get_active_emergencies():
    """Get all active emergency alerts"""
    try:
        emergency_model = Emergency(g.db)
        emergencies = emergency_model.get_active_emergencies()
        
        return jsonify({
            'total': len(emergencies),
            'emergencies': emergencies
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@emergency_bp.route('/<emergency_id>/status', methods=['PUT'])
def update_emergency_status(emergency_id):
    """Update emergency status (e.g., resolved)"""
    try:
        data = request.get_json()
        status = data.get('status')
        
        if not status:
            return jsonify({'error': 'Status is required'}), 400
        
        emergency_model = Emergency(g.db)
        success = emergency_model.update_emergency_status(emergency_id, status)
        
        if not success:
            return jsonify({'error': 'Emergency alert not found'}), 404
        
        return jsonify({'message': 'Emergency status updated'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@emergency_bp.route('/<emergency_id>/responder', methods=['POST'])
def add_responder(emergency_id):
    """Add responder to emergency"""
    try:
        data = request.get_json()
        
        if 'responder' not in data:
            return jsonify({'error': 'Responder info is required'}), 400
        
        emergency_model = Emergency(db)
        success = emergency_model.add_responder(emergency_id, data['responder'])
        
        if not success:
            return jsonify({'error': 'Emergency alert not found'}), 404
        
        return jsonify({'message': 'Responder added'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

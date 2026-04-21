from flask import Blueprint, request, jsonify, g
from ..models.consultation import Consultation
from datetime import datetime

consultation_bp = Blueprint('consultations', __name__, url_prefix='/api/consultations')

@consultation_bp.route('', methods=['POST'])
def create_consultation():
    """Create a new consultation/diagnosis"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if 'user_id' not in data:
            return jsonify({'error': 'user_id is required'}), 400
        
        consultation_model = Consultation(g.db)
        consultation_id = consultation_model.create_consultation(data)
        
        return jsonify({
            'message': 'Consultation created successfully',
            'consultation_id': consultation_id
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@consultation_bp.route('/<consultation_id>', methods=['GET'])
def get_consultation(consultation_id):
    """Get specific consultation"""
    try:
        consultation_model = Consultation(g.db)
        consultation = consultation_model.get_consultation(consultation_id)
        
        if not consultation:
            return jsonify({'error': 'Consultation not found'}), 404
        
        return jsonify(consultation), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@consultation_bp.route('/user/<user_id>', methods=['GET'])
def get_user_consultations(user_id):
    """Get all consultations for a user"""
    try:
        limit = request.args.get('limit', 10, type=int)
        skip = request.args.get('skip', 0, type=int)
        
        consultation_model = Consultation(g.db)
        consultations = consultation_model.get_user_consultations(user_id, limit, skip)
        
        return jsonify({
            'total': len(consultations),
            'consultations': consultations
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@consultation_bp.route('/<consultation_id>/close', methods=['PUT'])
def close_consultation(consultation_id):
    """Close a consultation"""
    try:
        consultation_model = Consultation(g.db)
        success = consultation_model.close_consultation(consultation_id)
        
        if not success:
            return jsonify({'error': 'Consultation not found'}), 404
        
        return jsonify({'message': 'Consultation closed successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@consultation_bp.route('/<consultation_id>', methods=['PUT'])
def update_consultation(consultation_id):
    """Update consultation notes"""
    try:
        data = request.get_json()
        consultation_model = Consultation(g.db)
        success = consultation_model.update_consultation(consultation_id, data)
        
        if not success:
            return jsonify({'error': 'Consultation not found'}), 404
        
        return jsonify({'message': 'Consultation updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

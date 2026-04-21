from flask import Blueprint, request, jsonify, g
from ..models.hospital import Hospital

hospital_bp = Blueprint('hospitals', __name__, url_prefix='/api/hospitals')

@hospital_bp.route('', methods=['POST'])
def create_hospital():
    """Create hospital record"""
    try:
        data = request.get_json()
        
        required = ['name', 'address', 'phone']
        if not all(field in data for field in required):
            return jsonify({'error': 'Missing required fields'}), 400
        
        hospital_model = Hospital(g.db)
        hospital_id = hospital_model.create_hospital(data)
        
        return jsonify({
            'message': 'Hospital created successfully',
            'hospital_id': hospital_id
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/<hospital_id>', methods=['GET'])
def get_hospital(hospital_id):
    """Get hospital details"""
    try:
        hospital_model = Hospital(g.db)
        hospital = hospital_model.get_hospital(hospital_id)
        
        if not hospital:
            return jsonify({'error': 'Hospital not found'}), 404
        
        return jsonify(hospital), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/nearby', methods=['GET'])
def get_nearby_hospitals():
    """Get nearby hospitals"""
    try:
        latitude = request.args.get('lat', type=float)
        longitude = request.args.get('lng', type=float)
        radius = request.args.get('radius', 10, type=float)
        
        if latitude is None or longitude is None:
            return jsonify({'error': 'Latitude and longitude are required'}), 400
        
        hospital_model = Hospital(g.db)
        hospitals = hospital_model.get_nearby_hospitals(latitude, longitude, radius)
        
        return jsonify({
            'total': len(hospitals),
            'hospitals': hospitals
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/emergency', methods=['GET'])
def get_emergency_hospitals():
    """Get hospitals with emergency services"""
    try:
        hospital_model = Hospital(g.db)
        hospitals = hospital_model.get_emergency_hospitals()
        
        return jsonify({
            'total': len(hospitals),
            'hospitals': hospitals
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/<hospital_id>', methods=['PUT'])
def update_hospital(hospital_id):
    """Update hospital information"""
    try:
        data = request.get_json()
        hospital_model = Hospital(g.db)
        success = hospital_model.update_hospital(hospital_id, data)
        
        if not success:
            return jsonify({'error': 'Hospital not found'}), 404
        
        return jsonify({'message': 'Hospital updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

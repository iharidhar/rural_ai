from flask import Blueprint, request, jsonify, g
from ..models.user import User
from datetime import datetime

user_bp = Blueprint('users', __name__, url_prefix='/api/users')

@user_bp.route('/register', methods=['POST'])
def register_user():
    """Register a new user with encrypted data"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required = ['name', 'phone', 'emergencyContactPhone', 'emergencyContactRelation']
        if not all(field in data for field in required):
            return jsonify({'error': f'Missing required fields. Required: {required}'}), 400
        
        # Check if user already exists
        user_model = User(g.db)
        existing = user_model.get_user_by_phone(data['phone'])
        if existing:
            return jsonify({'error': 'User with this phone number already exists'}), 409
        
        # Create user
        user_id = user_model.create_user(data)
        
        # Get the complete user data
        user_data = user_model.get_user(user_id)
        
        return jsonify({
            'message': 'User registered successfully',
            'user': user_data,
            'status': 'success'
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Registration failed: {str(e)}'}), 500

@user_bp.route('/login', methods=['POST'])
def login_user():
    """Login user by phone number (simplified for now)"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('phone'):
            return jsonify({'error': 'Phone number is required'}), 400
        
        user_model = User(g.db)
        
        # Find user by phone
        user = user_model.get_user_by_phone(data['phone'])
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Return user data
        user_data = user_model.get_user(str(user['_id']))
        
        # Update last login
        user_model.update_last_login(str(user['_id']))
        
        return jsonify({
            'message': 'Login successful',
            'user': user_data,
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Login failed: {str(e)}'}), 500

@user_bp.route('/<user_id>', methods=['GET'])
def get_user(user_id):
    """Get user profile"""
    try:
        user_model = User(g.db)
        user = user_model.get_user(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify(user), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/<user_id>', methods=['PUT'])
def update_user(user_id):
    """Update user profile with encryption for sensitive fields"""
    try:
        data = request.get_json()
        user_model = User(g.db)
        
        success = user_model.update_user(user_id, data)
        
        if not success:
            return jsonify({'error': 'User not found or update failed'}), 404
        
        # Return updated user data
        user = user_model.get_user(user_id)
        
        return jsonify({
            'message': 'User updated successfully',
            'user': user
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/<user_id>/language', methods=['PUT'])
def update_language_preference(user_id):
    """Update user's language preference"""
    try:
        data = request.get_json()
        
        if 'language' not in data:
            return jsonify({'error': 'Language field is required'}), 400
        
        # Valid language codes: 0=en, 1=te, 2=hi, 3=ta
        language = data.get('language')
        language_map = {
            0: 'en',
            1: 'te', 
            2: 'hi',
            3: 'ta'
        }
        
        if language not in language_map and language not in language_map.values():
            return jsonify({'error': f'Invalid language. Accepted: {list(language_map.values())}'}), 400
        
        user_model = User(g.db)
        
        # Update language in database
        success = user_model.update_user(user_id, {'language': language})
        
        if not success:
            return jsonify({'error': 'User not found or update failed'}), 404
        
        # Get updated user data
        user = user_model.get_user(user_id)
        
        return jsonify({
            'message': 'Language preference updated successfully',
            'user': user,
            'language': language_map.get(language, language)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/<user_id>/stats', methods=['GET'])
def get_user_stats(user_id):
    """Get user statistics and profile summary"""
    try:
        user_model = User(g.db)
        stats = user_model.get_user_stats(user_id)
        
        if not stats:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({
            'stats': stats,
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/search', methods=['GET'])
def search_users():
    """Search users by name"""
    try:
        name = request.args.get('name', '')
        limit = request.args.get('limit', 10, type=int)
        
        if not name:
            return jsonify({'error': 'Name parameter is required'}), 400
        
        user_model = User(g.db)
        users = user_model.search_users_by_name(name, limit)
        
        return jsonify({
            'users': users,
            'total': len(users),
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/<user_id>/profile', methods=['GET'])
def get_user_profile(user_id):
    """Get complete user profile with chat summary"""
    try:
        user_model = User(g.db)
        user = user_model.get_user(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get chat summary if available
        from ..models.chat_session import ChatSession
        chat_model = ChatSession(g.db)
        chat_summary = chat_model.get_session_summary(user_id)
        
        return jsonify({
            'user': user,
            'chat_summary': chat_summary,
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/<user_id>', methods=['DELETE'])
def delete_user(user_id):
    """Delete user account"""
    try:
        user_model = User(g.db)
        success = user_model.delete_user(user_id)
        
        if not success:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({'message': 'User deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/health', methods=['GET'])
def user_service_health():
    """Health check for user service"""
    return jsonify({'status': 'User service running', 'encrypted': False}), 200

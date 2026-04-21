from flask import Blueprint, request, jsonify, g
from ..models.chat_session import ChatSession
from ..models.user import User
from datetime import datetime

chat_bp = Blueprint('chat', __name__, url_prefix='/api/chat')

@chat_bp.route('/sessions', methods=['POST'])
def create_chat_session():
    """Create a new chat session"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('user_id'):
            return jsonify({'error': 'User ID is required'}), 400
        
        # Verify user exists
        user_model = User(g.db)
        user = user_model.get_user(data['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Create chat session
        chat_model = ChatSession(g.db)
        session_id = chat_model.create_session(data['user_id'], data)
        
        # Get the created session
        session = chat_model.get_session(session_id)
        
        return jsonify({
            'message': 'Chat session created successfully',
            'session': session,
            'status': 'success'
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Failed to create chat session: {str(e)}'}), 500

@chat_bp.route('/sessions/<session_id>', methods=['GET'])
def get_chat_session(session_id):
    """Get a specific chat session"""
    try:
        chat_model = ChatSession(g.db)
        session = chat_model.get_session(session_id)
        
        if not session:
            return jsonify({'error': 'Chat session not found'}), 404
        
        return jsonify(session), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/sessions/user/<user_id>', methods=['GET'])
def get_user_chat_sessions(user_id):
    """Get all chat sessions for a user"""
    try:
        # Verify user exists
        user_model = User(g.db)
        user = user_model.get_user(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get sessions
        chat_model = ChatSession(g.db)
        limit = request.args.get('limit', 10, type=int)
        offset = request.args.get('offset', 0, type=int)
        
        sessions = chat_model.get_user_sessions(user_id, limit, offset)
        
        return jsonify({
            'sessions': sessions,
            'total': len(sessions),
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/sessions/<session_id>/messages', methods=['POST'])
def add_message_to_session(session_id):
    """Add a message to a chat session"""
    try:
        data = request.get_json()
        message_data = data if isinstance(data, dict) else {}
        
        if not message_data:
            return jsonify({'error': 'Message data is required'}), 400
        
        chat_model = ChatSession(g.db)
        success = chat_model.add_message(session_id, message_data)
        
        if success:
            return jsonify({
                'message': 'Message added successfully',
                'status': 'success'
            }), 200
        else:
            return jsonify({'error': 'Failed to add message'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/sessions/<session_id>', methods=['PUT'])
def update_chat_session(session_id):
    """Update chat session information"""
    try:
        data = request.get_json()
        chat_model = ChatSession(g.db)
        
        success = chat_model.update_session(session_id, data)
        
        if success:
            return jsonify({
                'message': 'Chat session updated successfully',
                'status': 'success'
            }), 200
        else:
            return jsonify({'error': 'Failed to update chat session'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/sessions/<session_id>', methods=['DELETE'])
def delete_chat_session(session_id):
    """Delete a chat session (soft delete)"""
    try:
        chat_model = ChatSession(g.db)
        success = chat_model.delete_session(session_id)
        
        if success:
            return jsonify({
                'message': 'Chat session deleted successfully',
                'status': 'success'
            }), 200
        else:
            return jsonify({'error': 'Failed to delete chat session'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/summary/<user_id>', methods=['GET'])
def get_chat_summary(user_id):
    """Get chat summary for a user"""
    try:
        # Verify user exists
        user_model = User(g.db)
        user = user_model.get_user(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get summary
        chat_model = ChatSession(g.db)
        summary = chat_model.get_session_summary(user_id)
        
        return jsonify({
            'summary': summary,
            'status': 'success'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

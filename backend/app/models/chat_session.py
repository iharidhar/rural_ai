from datetime import datetime
from pymongo import MongoClient
from bson.objectid import ObjectId

class ChatSession:
    """Chat session model for storing user chat history"""
    
    def __init__(self, db):
        self.collection = db['chat_sessions']
    
    def create_session(self, user_id, session_data):
        """Create a new chat session"""
        session = {
            'user_id': user_id,
            'session_name': session_data.get('session_name', f"Session {datetime.now().strftime('%Y-%m-%d %H:%M')}"),
            'messages': session_data.get('messages', []),
            'symptoms': session_data.get('symptoms', []),
            'diagnosis': session_data.get('diagnosis', ''),
            'recommendations': session_data.get('recommendations', []),
            'language': session_data.get('language', 'en'),
            'status': session_data.get('status', 'active'),  # active, archived, deleted
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'metadata': session_data.get('metadata', {})
        }
        result = self.collection.insert_one(session)
        return str(result.inserted_id)
    
    def get_session(self, session_id):
        """Get chat session by ID"""
        try:
            session = self.collection.find_one({'_id': ObjectId(session_id)})
            if session:
                session['_id'] = str(session['_id'])
            return session
        except Exception as e:
            return None
    
    def get_user_sessions(self, user_id, limit=10, offset=0):
        """Get all chat sessions for a user"""
        try:
            sessions = list(self.collection.find({'user_id': user_id, 'status': {'$ne': 'deleted'}})
                            .sort('updated_at', -1)
                            .skip(offset)
                            .limit(limit))
            
            # Convert ObjectId to string for each session
            for session in sessions:
                session['_id'] = str(session['_id'])
            
            return sessions
        except Exception as e:
            return []
    
    def add_message(self, session_id, message_data):
        """Add a message to a chat session"""
        try:
            message = {
                'id': message_data.get('id', str(datetime.utcnow().timestamp())),
                'from': message_data.get('from', 'user'),  # user or ai
                'text': message_data.get('text', ''),
                'timestamp': message_data.get('timestamp', datetime.utcnow()),
                'metadata': message_data.get('metadata', {})
            }
            
            result = self.collection.update_one(
                {'_id': ObjectId(session_id)},
                {
                    '$push': {'messages': message},
                    '$set': {'updated_at': datetime.utcnow()}
                }
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def update_session(self, session_id, session_data):
        """Update chat session information"""
        try:
            update_data = {'updated_at': datetime.utcnow()}
            
            # Update allowed fields
            for field in ['session_name', 'symptoms', 'diagnosis', 'recommendations', 'status', 'metadata']:
                if field in session_data:
                    update_data[field] = session_data[field]
            
            result = self.collection.update_one(
                {'_id': ObjectId(session_id)},
                {'$set': update_data}
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def delete_session(self, session_id):
        """Soft delete a chat session"""
        try:
            result = self.collection.update_one(
                {'_id': ObjectId(session_id)},
                {'$set': {'status': 'deleted', 'updated_at': datetime.utcnow()}}
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def get_session_summary(self, user_id):
        """Get summary of all user sessions"""
        try:
            pipeline = [
                {'$match': {'user_id': user_id, 'status': {'$ne': 'deleted'}}},
                {'$group': {
                    '_id': None,
                    'total_sessions': {'$sum': 1},
                    'total_messages': {'$sum': {'$size': '$messages'}},
                    'last_session': {'$max': '$updated_at'},
                    'languages_used': {'$addToSet': '$language'}
                }},
                {'$project': {
                    '_id': 0,
                    'total_sessions': 1,
                    'total_messages': 1,
                    'last_session': 1,
                    'languages_used': 1
                }}
            ]
            
            result = list(self.collection.aggregate(pipeline))
            return result[0] if result else None
        except Exception as e:
            return None

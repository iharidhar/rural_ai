from datetime import datetime
from pymongo import MongoClient
from bson.objectid import ObjectId

class User:
    """User model for database operations"""
    
    def __init__(self, db):
        self.collection = db['users']
    
    def create_user(self, user_data):
        """Create a new user with enhanced profile schema"""
        user = {
            # Basic Information
            'name': user_data.get('name', ''),
            'phone': user_data.get('phone'),
            'email': user_data.get('email', ''),
            
            # Health Profile
            'age': user_data.get('age'),
            'gender': user_data.get('gender', ''),
            'blood_type': user_data.get('blood_type', user_data.get('blood', 'A+')),
            'height': user_data.get('height'),  # in cm
            'weight': user_data.get('weight'),  # in kg
            'allergies': user_data.get('allergies', ''),
            'chronic_conditions': user_data.get('chronic_conditions', []),
            'medications': user_data.get('medications', []),
            
            # Emergency Contacts
            'emergency_contact_phone': user_data.get('emergencyContactPhone'),
            'emergency_contact_relation': user_data.get('emergencyContactRelation', ''),
            'emergency_contact_name': user_data.get('emergencyContactName', ''),
            
            # Preferences
            'language': user_data.get('langIdx', 0),
            'preferred_language_code': self._get_language_code(user_data.get('langIdx', 0)),
            'notification_preferences': {
                'sms_enabled': user_data.get('sms_enabled', True),
                'email_enabled': user_data.get('email_enabled', False),
                'emergency_alerts': user_data.get('emergency_alerts', True)
            },
            
            # Location
            'address': user_data.get('address', ''),
            'city': user_data.get('city', ''),
            'state': user_data.get('state', ''),
            'pincode': user_data.get('pincode', ''),
            
            # Metadata
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'last_login': datetime.utcnow(),
            'is_active': True,
            'profile_completed': self._check_profile_completion(user_data),
            'registration_source': user_data.get('registration_source', 'mobile_app')
        }
        result = self.collection.insert_one(user)
        return str(result.inserted_id)
    
    def get_user(self, user_id):
        """Get user by ID"""
        try:
            user = self.collection.find_one({'_id': ObjectId(user_id)})
            if user:
                user['_id'] = str(user['_id'])
            return user
        except Exception as e:
            return None
    
    def update_user(self, user_id, user_data):
        """Update user information with enhanced schema"""
        try:
            update_data = {'updated_at': datetime.utcnow()}
            
            # Update all allowed fields
            allowed_fields = [
                'name', 'phone', 'email', 'age', 'gender', 'blood_type', 'height', 'weight',
                'allergies', 'chronic_conditions', 'medications', 'emergency_contact_phone',
                'emergency_contact_relation', 'emergency_contact_name', 'language',
                'preferred_language_code', 'notification_preferences', 'address', 'city',
                'state', 'pincode'
            ]
            
            for field in allowed_fields:
                if field in user_data:
                    update_data[field] = user_data[field]
            
            # Update profile completion status
            current_user = self.get_user(user_id)
            if current_user:
                updated_user = {**current_user, **user_data}
                update_data['profile_completed'] = self._check_profile_completion(updated_user)
            
            result = self.collection.update_one(
                {'_id': ObjectId(user_id)},
                {'$set': update_data}
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def update_last_login(self, user_id):
        """Update user's last login timestamp"""
        try:
            result = self.collection.update_one(
                {'_id': ObjectId(user_id)},
                {'$set': {'last_login': datetime.utcnow()}}
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def get_user_by_phone(self, phone):
        """Get user by phone number"""
        try:
            user = self.collection.find_one({'phone': phone})
            if user:
                user['_id'] = str(user['_id'])
            return user
        except Exception as e:
            return None
    
    def search_users_by_name(self, name, limit=10):
        """Search users by name (partial match)"""
        try:
            users = list(self.collection.find({
                'name': {'$regex': name, '$options': 'i'},
                'is_active': True
            }).limit(limit))
            
            for user in users:
                user['_id'] = str(user['_id'])
            
            return users
        except Exception as e:
            return []
    
    def get_user_stats(self, user_id):
        """Get user statistics"""
        try:
            pipeline = [
                {'$match': {'_id': ObjectId(user_id)}},
                {'$project': {
                    '_id': 0,
                    'name': 1,
                    'phone': 1,
                    'registration_date': '$created_at',
                    'last_login': 1,
                    'profile_completed': 1,
                    'total_sessions': 1
                }}
            ]
            
            result = list(self.collection.aggregate(pipeline))
            return result[0] if result else None
        except Exception as e:
            return None
    
    def _get_language_code(self, lang_idx):
        """Get language code from index"""
        languages = ['en', 'hi', 'te', 'ta']
        return languages[lang_idx] if 0 <= lang_idx < len(languages) else 'en'
    
    def _check_profile_completion(self, user_data):
        """Check if user profile is completed"""
        required_fields = ['name', 'phone', 'age', 'blood_type']
        optional_fields = ['emergency_contact_phone', 'emergency_contact_relation']
        
        required_complete = all(user_data.get(field) for field in required_fields)
        optional_complete = any(user_data.get(field) for field in optional_fields)
        
        return required_complete and optional_complete
    
    def delete_user(self, user_id):
        """Delete user"""
        try:
            result = self.collection.delete_one({'_id': ObjectId(user_id)})
            return result.deleted_count > 0
        except Exception as e:
            return False

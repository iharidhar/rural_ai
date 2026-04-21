from datetime import datetime
from bson.objectid import ObjectId

class Emergency:
    """Emergency alert model for database operations"""
    
    def __init__(self, db):
        self.collection = db['emergencies']
    
    def create_emergency_alert(self, emergency_data):
        """Create an emergency alert"""
        emergency = {
            'user_id': emergency_data.get('user_id'),
            'location': emergency_data.get('location', {}),
            'severity': emergency_data.get('severity', 'critical'),
            'description': emergency_data.get('description', ''),
            'symptoms': emergency_data.get('symptoms', []),
            'status': 'active',
            'alerts_sent': [],
            'responders_notified': [],
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        result = self.collection.insert_one(emergency)
        return str(result.inserted_id)
    
    def get_emergency(self, emergency_id):
        """Get emergency alert by ID"""
        try:
            emergency = self.collection.find_one({'_id': ObjectId(emergency_id)})
            if emergency:
                emergency['_id'] = str(emergency['_id'])
            return emergency
        except Exception as e:
            return None
    
    def get_active_emergencies(self):
        """Get all active emergency alerts"""
        try:
            emergencies = list(
                self.collection.find({'status': 'active'}).sort('created_at', -1)
            )
            for emergency in emergencies:
                emergency['_id'] = str(emergency['_id'])
            return emergencies
        except Exception as e:
            return []
    
    def update_emergency_status(self, emergency_id, status):
        """Update emergency status"""
        try:
            result = self.collection.update_one(
                {'_id': ObjectId(emergency_id)},
                {'$set': {
                    'status': status,
                    'updated_at': datetime.utcnow()
                }}
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def add_responder(self, emergency_id, responder_info):
        """Add a responder to the emergency"""
        try:
            result = self.collection.update_one(
                {'_id': ObjectId(emergency_id)},
                {'$push': {
                    'responders_notified': {
                        **responder_info,
                        'notified_at': datetime.utcnow()
                    }
                }}
            )
            return result.modified_count > 0
        except Exception as e:
            return False

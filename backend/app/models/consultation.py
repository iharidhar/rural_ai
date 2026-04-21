from datetime import datetime
from bson.objectid import ObjectId

class Consultation:
    """Consultation/Chat model for database operations"""
    
    def __init__(self, db):
        self.collection = db['consultations']
    
    def create_consultation(self, consultation_data):
        """Create a new consultation record"""
        consultation = {
            'user_id': consultation_data.get('user_id'),
            'symptoms': consultation_data.get('symptoms', []),
            'diagnosis': consultation_data.get('diagnosis', ''),
            'confidence': consultation_data.get('confidence', 0),
            'severity': consultation_data.get('severity', 'mild'),
            'is_emergency': consultation_data.get('is_emergency', False),
            'medical_advice': consultation_data.get('medical_advice', {}),
            'alternatives': consultation_data.get('alternatives', []),
            'created_at': datetime.utcnow(),
            'status': 'open'
        }
        result = self.collection.insert_one(consultation)
        return str(result.inserted_id)
    
    def get_consultation(self, consultation_id):
        """Get consultation by ID"""
        try:
            consultation = self.collection.find_one({'_id': ObjectId(consultation_id)})
            if consultation:
                consultation['_id'] = str(consultation['_id'])
            return consultation
        except Exception as e:
            return None
    
    def get_user_consultations(self, user_id, limit=10, skip=0):
        """Get all consultations for a user"""
        try:
            consultations = list(
                self.collection.find(
                    {'user_id': user_id}
                ).sort('created_at', -1).skip(skip).limit(limit)
            )
            for consultation in consultations:
                consultation['_id'] = str(consultation['_id'])
            return consultations
        except Exception as e:
            return []
    
    def update_consultation(self, consultation_id, update_data):
        """Update consultation"""
        try:
            update_data['updated_at'] = datetime.utcnow()
            result = self.collection.update_one(
                {'_id': ObjectId(consultation_id)},
                {'$set': update_data}
            )
            return result.modified_count > 0
        except Exception as e:
            return False
    
    def close_consultation(self, consultation_id):
        """Close a consultation"""
        try:
            result = self.collection.update_one(
                {'_id': ObjectId(consultation_id)},
                {'$set': {'status': 'closed', 'closed_at': datetime.utcnow()}}
            )
            return result.modified_count > 0
        except Exception as e:
            return False

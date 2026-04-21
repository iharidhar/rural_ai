from datetime import datetime
from bson.objectid import ObjectId

class Hospital:
    """Hospital model for database operations"""
    
    def __init__(self, db):
        self.collection = db['hospitals']
    
    def create_hospital(self, hospital_data):
        """Create a hospital record"""
        hospital = {
            'name': hospital_data.get('name', ''),
            'address': hospital_data.get('address', ''),
            'phone': hospital_data.get('phone', ''),
            'email': hospital_data.get('email', ''),
            'location': hospital_data.get('location', {}),  # {latitude, longitude}
            'specialties': hospital_data.get('specialties', []),
            'emergency_services': hospital_data.get('emergency_services', False),
            'ambulance_available': hospital_data.get('ambulance_available', False),
            'beds_available': hospital_data.get('beds_available', 0),
            'doctors': hospital_data.get('doctors', []),
            'rating': hospital_data.get('rating', 0),
            'working_hours': hospital_data.get('working_hours', {}),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        result = self.collection.insert_one(hospital)
        return str(result.inserted_id)
    
    def get_hospital(self, hospital_id):
        """Get hospital by ID"""
        try:
            hospital = self.collection.find_one({'_id': ObjectId(hospital_id)})
            if hospital:
                hospital['_id'] = str(hospital['_id'])
            return hospital
        except Exception as e:
            return None
    
    def get_nearby_hospitals(self, latitude, longitude, radius_km=10):
        """Get hospitals near a location (simple distance calculation)"""
        try:
            # Use MongoDB geospatial query if location index is set up
            hospitals = list(
                self.collection.find({
                    'location': {
                        '$near': {
                            '$geometry': {
                                'type': 'Point',
                                'coordinates': [longitude, latitude]
                            },
                            '$maxDistance': radius_km * 1000
                        }
                    }
                }).limit(10)
            )
            for hospital in hospitals:
                hospital['_id'] = str(hospital['_id'])
            return hospitals
        except Exception as e:
            # Fallback: return all hospitals with emergency services
            return self.get_emergency_hospitals()
    
    def get_emergency_hospitals(self):
        """Get all hospitals with emergency services"""
        try:
            hospitals = list(
                self.collection.find({'emergency_services': True}).limit(10)
            )
            for hospital in hospitals:
                hospital['_id'] = str(hospital['_id'])
            return hospitals
        except Exception as e:
            return []
    
    def update_hospital(self, hospital_id, update_data):
        """Update hospital information"""
        try:
            update_data['updated_at'] = datetime.utcnow()
            result = self.collection.update_one(
                {'_id': ObjectId(hospital_id)},
                {'$set': update_data}
            )
            return result.modified_count > 0
        except Exception as e:
            return False

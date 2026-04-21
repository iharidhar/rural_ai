#!/usr/bin/env python
"""
Run this script to initialize the backend with sample data
"""

from app import create_app
from app.models.user import User
from app.models.hospital import Hospital
from datetime import datetime

def init_sample_data():
    """Initialize database with sample data"""
    app = create_app()
    
    with app.app_context():
        db = app.db
        
        if db is None:
            print("ERROR: Could not connect to MongoDB")
            return
        
        # Sample hospitals
        hospitals = [
            {
                'name': 'City General Hospital',
                'address': '123 Medical Ave, City Center',
                'phone': '+1-555-0101',
                'email': 'info@cityhospital.com',
                'location': {'latitude': 40.7128, 'longitude': -74.0060},
                'specialties': ['Emergency', 'Cardiology', 'Orthopedics'],
                'emergency_services': True,
                'ambulance_available': True,
                'beds_available': 150,
                'rating': 4.8
            },
            {
                'name': 'Rural Care Center',
                'address': '456 Health Rd, Rural Area',
                'phone': '+1-555-0102',
                'email': 'info@ruralcare.com',
                'location': {'latitude': 39.7128, 'longitude': -75.0060},
                'specialties': ['General Medicine', 'Emergency'],
                'emergency_services': True,
                'ambulance_available': True,
                'beds_available': 50,
                'rating': 4.5
            }
        ]
        
        # Insert sample hospitals
        hospital_model = Hospital(db)
        for hospital_data in hospitals:
            try:
                hospital_id = hospital_model.create_hospital(hospital_data)
                print(f"✓ Created hospital: {hospital_data['name']} (ID: {hospital_id})")
            except Exception as e:
                print(f"✗ Failed to create hospital: {str(e)}")
        
        print("\n✓ Sample data initialized successfully!")
        print(f"✓ Database: {app.config['MONGODB_DB_NAME']}")

if __name__ == '__main__':
    init_sample_data()

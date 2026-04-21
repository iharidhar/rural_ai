#!/usr/bin/env python3
"""
Backend API Testing Script
Tests all endpoints of the RuralCareAI backend
"""

import requests
import json
import time
from datetime import datetime

BASE_URL = 'http://localhost:5000'
API_URL = f'{BASE_URL}/api'

# Test data
TEST_USER_PHONE = '9876543210'
TEST_USER_DATA = {
    'name': 'Test User',
    'phone': TEST_USER_PHONE,
    'age': 35,
    'gender': 'M',
    'blood': 'O+',
    'language': 'en',
    'email': 'test@example.com',
    'emergencyContactPhone': '9876543211',
    'relation': 'Friend'
}

def print_section(title):
    """Print a section header"""
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}\n")

def print_result(name, success, response=None):
    """Print test result"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} | {name}")
    if response and not success:
        print(f"       Error: {response}")

def test_health_endpoints():
    """Test health check endpoints"""
    print_section("TESTING HEALTH ENDPOINTS")
    
    try:
        # Test basic health check
        response = requests.get(f'{API_URL}/health')
        success = response.status_code == 200
        print_result("GET /api/health", success, response.text if not success else None)
        
        # Test status endpoint
        response = requests.get(f'{API_URL}/status')
        success = response.status_code == 200
        print_result("GET /api/status", success, response.text if not success else None)
        
        # Test language service health
        response = requests.get(f'{API_URL}/languages/health')
        success = response.status_code == 200
        print_result("GET /api/languages/health", success, response.text if not success else None)
        
    except Exception as e:
        print_result("Health endpoints", False, str(e))

def test_user_endpoints():
    """Test user authentication endpoints"""
    print_section("TESTING USER ENDPOINTS")
    
    global TEST_USER_ID
    TEST_USER_ID = None
    
    try:
        # Test user registration
        response = requests.post(
            f'{API_URL}/users/register',
            json=TEST_USER_DATA,
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code in [200, 201]
        print_result("POST /api/users/register", success, response.text if not success else None)
        
        if success:
            TEST_USER_ID = response.json().get('user_id')
            print(f"       Created user ID: {TEST_USER_ID}")
        
        # Test user login
        response = requests.post(
            f'{API_URL}/users/login',
            json={'phone': TEST_USER_PHONE},
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code == 200
        print_result("POST /api/users/login", success, response.text if not success else None)
        
        if success and TEST_USER_ID:
            # Test get user profile
            response = requests.get(f'{API_URL}/users/{TEST_USER_ID}')
            success = response.status_code == 200
            print_result(f"GET /api/users/{TEST_USER_ID}", success, response.text if not success else None)
            
            # Test update user profile
            response = requests.put(
                f'{API_URL}/users/{TEST_USER_ID}',
                json={'age': 36},
                headers={'Content-Type': 'application/json'}
            )
            success = response.status_code == 200
            print_result(f"PUT /api/users/{TEST_USER_ID}", success, response.text if not success else None)
    
    except Exception as e:
        print_result("User endpoints", False, str(e))

def test_translation_endpoints():
    """Test translation endpoints"""
    print_section("TESTING TRANSLATION ENDPOINTS")
    
    try:
        # Test language detection
        response = requests.post(
            f'{API_URL}/detect-language',
            json={'text': 'నా తలకు నొప్పి ఉంది'},
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code == 200
        print_result("POST /api/detect-language", success, response.text if not success else None)
        
        # Test translation English to Telugu
        response = requests.post(
            f'{API_URL}/translate',
            json={
                'text': 'I have a headache',
                'sourceLang': 'en',
                'targetLang': 'te'
            },
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code == 200
        print_result("POST /api/translate (en→te)", success, response.text if not success else None)
        
        # Test translation Telugu to English
        response = requests.post(
            f'{API_URL}/translate',
            json={
                'text': 'నా తలకు నొప్పి ఉంది',
                'sourceLang': 'te',
                'targetLang': 'en'
            },
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code == 200
        print_result("POST /api/translate (te→en)", success, response.text if not success else None)
        
    except Exception as e:
        print_result("Translation endpoints", False, str(e))

def test_diagnosis_endpoint():
    """Test diagnosis endpoint"""
    print_section("TESTING DIAGNOSIS ENDPOINT")
    
    try:
        response = requests.post(
            f'{API_URL}/diagnose',
            json={'symptoms': 'I have fever, cough, and body ache'},
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code == 200
        print_result("POST /api/diagnose", success, response.text if not success else None)
        
        if success:
            data = response.json()
            print(f"       Disease: {data.get('disease')}")
            print(f"       Confidence: {data.get('confidence')}%")
            print(f"       Severity: {data.get('severity')}")
    
    except Exception as e:
        print_result("Diagnosis endpoint", False, str(e))

def test_tts_endpoint():
    """Test text-to-speech endpoint"""
    print_section("TESTING TEXT-TO-SPEECH ENDPOINT")
    
    try:
        response = requests.post(
            f'{API_URL}/tts',
            json={
                'text': 'మీకు జ్వరం ఉంది',
                'lang': 'te'
            },
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code == 200 and 'audio/mpeg' in response.headers.get('Content-Type', '')
        print_result("POST /api/tts", success, response.text if not success else None)
        
        if success:
            print(f"       Audio size: {len(response.content)} bytes")
    
    except Exception as e:
        print_result("TTS endpoint", False, str(e))

def test_consultation_endpoints():
    """Test consultation endpoints"""
    print_section("TESTING CONSULTATION ENDPOINTS")
    
    if not TEST_USER_ID:
        print("⚠️  Skipping consultation tests - no user ID available")
        return
    
    global TEST_CONSULTATION_ID
    TEST_CONSULTATION_ID = None
    
    try:
        # Create consultation
        response = requests.post(
            f'{API_URL}/consultations',
            json={
                'user_id': TEST_USER_ID,
                'symptoms': 'fever and cough',
                'diagnosis': 'Viral Influenza'
            },
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code in [200, 201]
        print_result("POST /api/consultations", success, response.text if not success else None)
        
        if success:
            TEST_CONSULTATION_ID = response.json().get('consultation_id')
            print(f"       Created consultation ID: {TEST_CONSULTATION_ID}")
        
        # Get user consultations
        response = requests.get(f'{API_URL}/consultations/user/{TEST_USER_ID}')
        success = response.status_code == 200
        print_result(f"GET /api/consultations/user/{TEST_USER_ID}", success, response.text if not success else None)
        
        if success and TEST_CONSULTATION_ID:
            # Get specific consultation
            response = requests.get(f'{API_URL}/consultations/{TEST_CONSULTATION_ID}')
            success = response.status_code == 200
            print_result(f"GET /api/consultations/{TEST_CONSULTATION_ID}", success, response.text if not success else None)
    
    except Exception as e:
        print_result("Consultation endpoints", False, str(e))

def test_hospital_endpoints():
    """Test hospital endpoints"""
    print_section("TESTING HOSPITAL ENDPOINTS")
    
    try:
        # Test nearby hospitals search
        response = requests.get(
            f'{API_URL}/hospitals/nearby',
            params={
                'lat': 17.3850,
                'lon': 78.4867,
                'radius': 10
            }
        )
        success = response.status_code == 200
        print_result("GET /api/hospitals/nearby", success, response.text if not success else None)
    
    except Exception as e:
        print_result("Hospital endpoints", False, str(e))

def test_emergency_endpoints():
    """Test emergency endpoints"""
    print_section("TESTING EMERGENCY ENDPOINTS")
    
    if not TEST_USER_ID:
        print("⚠️  Skipping emergency tests - no user ID available")
        return
    
    try:
        # Create emergency alert
        response = requests.post(
            f'{API_URL}/emergencies',
            json={
                'user_id': TEST_USER_ID,
                'location': '17.3850,78.4867',
                'severity': 'moderate',
                'description': 'Severe chest pain'
            },
            headers={'Content-Type': 'application/json'}
        )
        success = response.status_code in [200, 201]
        print_result("POST /api/emergencies", success, response.text if not success else None)
    
    except Exception as e:
        print_result("Emergency endpoints", False, str(e))

def run_all_tests():
    """Run all API tests"""
    print("\n")
    print("╔" + "="*58 + "╗")
    print("║" + "RuralCareAI Backend API Testing Suite".center(58) + "║")
    print("║" + f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}".center(58) + "║")
    print("╚" + "="*58 + "╝")
    
    # Check if backend is running
    try:
        response = requests.get(f'{BASE_URL}/api/health', timeout=2)
    except Exception as e:
        print("\n❌ ERROR: Backend server is not running!")
        print(f"   Make sure Flask is running at {BASE_URL}")
        print(f"   Error: {str(e)}")
        return
    
    # Run all test suites
    test_health_endpoints()
    test_user_endpoints()
    test_translation_endpoints()
    test_diagnosis_endpoint()
    test_tts_endpoint()
    test_consultation_endpoints()
    test_hospital_endpoints()
    test_emergency_endpoints()
    
    print_section("TEST SUMMARY")
    print("✅ All endpoint tests completed!")
    print("\nNote: Some tests may fail if:")
    print("  • Backend dependencies are not installed (pip install -r requirements.txt)")
    print("  • Models haven't been downloaded yet (first run takes longer)")
    print("  • MongoDB is not running or configured")
    print("  • API keys/credentials are not set up")

if __name__ == '__main__':
    run_all_tests()

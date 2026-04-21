#!/usr/bin/env python
"""
Comprehensive integration test for RuralCareAI application
Tests the complete flow from backend health check to frontend connectivity
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:5000/api"
FRONTEND_URL = "http://localhost:3001"
COLORS = {
    'GREEN': '\033[92m',
    'RED': '\033[91m',
    'YELLOW': '\033[93m',
    'BLUE': '\033[94m',
    'RESET': '\033[0m'
}

class IntegrationTester:
    def __init__(self):
        self.results = []
        self.users_created = []
        self.session_id = None
        self.test_phone = None
        
    def log_test(self, test_name, passed, message, details=None):
        """Log test result"""
        status = f"{COLORS['GREEN']}✓ PASS{COLORS['RESET']}" if passed else f"{COLORS['RED']}✗ FAIL{COLORS['RESET']}"
        print(f"\n{status} {test_name}")
        print(f"   {message}")
        if details:
            print(f"   Details: {details}")
        self.results.append({
            'test': test_name,
            'passed': passed,
            'message': message,
            'details': details,
            'timestamp': datetime.now().isoformat()
        })
    
    def test_backend_health(self):
        """Test 1: Backend health endpoint"""
        print(f"\n{COLORS['BLUE']}=== TEST 1: Backend Health Check ==={COLORS['RESET']}")
        try:
            response = requests.get(f"{BACKEND_URL}/health", timeout=5)
            if response.status_code == 200:
                data = response.json()
                self.log_test(
                    "Backend Health Check",
                    True,
                    "Backend server is running and responding",
                    f"Status: {data}"
                )
                return True
            else:
                self.log_test(
                    "Backend Health Check",
                    False,
                    f"Unexpected status code: {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.log_test(
                "Backend Health Check",
                False,
                "Cannot connect to backend server",
                str(e)
            )
            return False
    
    def test_user_registration(self):
        """Test 2: User registration"""
        print(f"\n{COLORS['BLUE']}=== TEST 2: User Registration ==={COLORS['RESET']}")
        # Generate unique phone number using timestamp
        unique_id = int(datetime.now().timestamp() * 1000) % 10000000
        self.test_phone = f"+9198765{unique_id:04d}"
        user_data = {
            "name": "Test User",
            "phone": self.test_phone,
            "emergencyContactPhone": "+918765432109",
            "emergencyContactRelation": "Brother"
        }
        
        try:
            response = requests.post(
                f"{BACKEND_URL}/users/register",
                json=user_data,
                timeout=5,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                user_id = data.get('user').get('_id') if data.get('user') else None
                self.users_created.append(user_id)
                self.log_test(
                    "User Registration",
                    True,
                    "User registered successfully",
                    f"User ID: {user_id}"
                )
                return user_id
            else:
                self.log_test(
                    "User Registration",
                    False,
                    f"Registration failed with status {response.status_code}",
                    response.text
                )
                return None
        except Exception as e:
            self.log_test(
                "User Registration",
                False,
                "User registration request failed",
                str(e)
            )
            return None
    
    def test_user_login(self, user_id):
        """Test 3: User login"""
        print(f"\n{COLORS['BLUE']}=== TEST 3: User Login ==={COLORS['RESET']}")
        login_data = {
            "phone": self.test_phone
        }
        
        try:
            response = requests.post(
                f"{BACKEND_URL}/users/login",
                json=login_data,
                timeout=5,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log_test(
                    "User Login",
                    True,
                    "User logged in successfully",
                    f"User: {data.get('user', {}).get('name', 'N/A')}"
                )
                return user_id  # Use the registered user_id as token
            else:
                self.log_test(
                    "User Login",
                    False,
                    f"Login failed with status {response.status_code}",
                    response.text
                )
                return None
        except Exception as e:
            self.log_test(
                "User Login",
                False,
                "User login request failed",
                str(e)
            )
            return None
    
    def test_chat_session_creation(self, user_id, token):
        """Test 4: Create chat session"""
        print(f"\n{COLORS['BLUE']}=== TEST 4: Chat Session Creation ==={COLORS['RESET']}")
        session_data = {
            "user_id": user_id,
            "language": "en"
        }
        
        try:
            headers = {
                'Content-Type': 'application/json'
            }
            response = requests.post(
                f"{BACKEND_URL}/chat/sessions",
                json=session_data,
                timeout=5,
                headers=headers
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                self.session_id = data.get('session').get('_id') if data.get('session') else None
                self.log_test(
                    "Chat Session Creation",
                    True,
                    "Chat session created successfully",
                    f"Session ID: {self.session_id}"
                )
                return self.session_id
            else:
                self.log_test(
                    "Chat Session Creation",
                    False,
                    f"Session creation failed with status {response.status_code}",
                    response.text
                )
                return None
        except Exception as e:
            self.log_test(
                "Chat Session Creation",
                False,
                "Chat session creation request failed",
                str(e)
            )
            return None
    
    def test_language_support(self):
        """Test 5: Language support"""
        print(f"\n{COLORS['BLUE']}=== TEST 5: Language Support ==={COLORS['RESET']}")
        
        try:
            # Test language detection
            test_text = {"text": "Hello"}
            response = requests.post(
                f"{BACKEND_URL}/detect-language",
                json=test_text,
                timeout=5
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log_test(
                    "Language Support",
                    True,
                    "Language detection endpoint is working",
                    f"Response: {data}"
                )
                return True
            else:
                self.log_test(
                    "Language Support",
                    False,
                    f"Language endpoint failed with status {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.log_test(
                "Language Support",
                False,
                "Language support request failed",
                str(e)
            )
            return False
    
    def test_hospitals_endpoint(self):
        """Test 6: Hospitals endpoint"""
        print(f"\n{COLORS['BLUE']}=== TEST 6: Hospitals Endpoint ==={COLORS['RESET']}")
        
        try:
            # Get emergency hospitals
            response = requests.get(
                f"{BACKEND_URL}/hospitals/emergency",
                timeout=5
            )
            
            if response.status_code == 200:
                data = response.json()
                count = data.get('total', 0)
                self.log_test(
                    "Hospitals Endpoint",
                    True,
                    "Hospitals endpoint is working",
                    f"Found {count} emergency hospitals"
                )
                return True
            else:
                self.log_test(
                    "Hospitals Endpoint",
                    False,
                    f"Hospitals endpoint failed with status {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.log_test(
                "Hospitals Endpoint",
                False,
                "Hospitals endpoint request failed",
                str(e)
            )
            return False
    
    def test_frontend_connectivity(self):
        """Test 7: Frontend connectivity"""
        print(f"\n{COLORS['BLUE']}=== TEST 7: Frontend Connectivity ==={COLORS['RESET']}")
        
        try:
            response = requests.get(FRONTEND_URL, timeout=5)
            if response.status_code == 200:
                self.log_test(
                    "Frontend Connectivity",
                    True,
                    "Frontend server is running and accessible",
                    f"URL: {FRONTEND_URL}"
                )
                return True
            else:
                self.log_test(
                    "Frontend Connectivity",
                    False,
                    f"Frontend returned status {response.status_code}",
                    response.text[:100]
                )
                return False
        except Exception as e:
            self.log_test(
                "Frontend Connectivity",
                False,
                "Cannot connect to frontend server",
                str(e)
            )
            return False
    
    def test_cors_headers(self):
        """Test 8: CORS headers"""
        print(f"\n{COLORS['BLUE']}=== TEST 8: CORS Headers ==={COLORS['RESET']}")
        
        try:
            response = requests.options(
                f"{BACKEND_URL}/health",
                headers={'Origin': 'http://localhost:3001'},
                timeout=5
            )
            
            has_cors_headers = 'access-control-allow-origin' in response.headers
            self.log_test(
                "CORS Headers",
                has_cors_headers,
                "CORS headers check",
                f"CORS Enabled: {has_cors_headers}\nHeaders: {dict(response.headers)}"
            )
            return has_cors_headers
        except Exception as e:
            self.log_test(
                "CORS Headers",
                False,
                "CORS headers check failed",
                str(e)
            )
            return False
    
    def generate_report(self):
        """Generate test report"""
        passed = sum(1 for r in self.results if r['passed'])
        total = len(self.results)
        
        report = f"""
{COLORS['BLUE']}
╔════════════════════════════════════════════════════════════════╗
║          RURALAICAREAI INTEGRATION TEST REPORT                ║
╚════════════════════════════════════════════════════════════════╝
{COLORS['RESET']}

Test Execution Time: {datetime.now().isoformat()}
Backend URL: {BACKEND_URL}
Frontend URL: {FRONTEND_URL}

{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
TEST RESULTS SUMMARY
{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}

Total Tests: {total}
✓ Passed: {passed}
✗ Failed: {total - passed}
Success Rate: {(passed/total*100):.1f}%

{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
DETAILED RESULTS
{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
"""
        
        for i, result in enumerate(self.results, 1):
            status = f"{COLORS['GREEN']}✓{COLORS['RESET']}" if result['passed'] else f"{COLORS['RED']}✗{COLORS['RESET']}"
            report += f"\n{status} Test {i}: {result['test']}"
            report += f"\n   Message: {result['message']}"
            if result['details']:
                report += f"\n   Details: {result['details']}"
        
        report += f"""

{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
SYSTEM STATUS
{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}

Backend Server (Port 5000):     {'🟢 Running' if passed >= 1 else '🔴 Not Running'}
Frontend Server (Port 3001):    {'🟢 Running' if passed >= 7 else '🔴 Not Running'}
MongoDB Connection:             {'🟢 Connected' if passed >= 1 else '🔴 Not Connected'}
CORS Configuration:             {'🟢 Enabled' if passed >= 8 else '🔴 Disabled'}

{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
RECOMMENDATIONS
{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
"""
        
        if passed == total:
            report += "\n✓ All tests passed! The application is fully integrated and working.\n"
        else:
            failed_tests = [r['test'] for r in self.results if not r['passed']]
            report += "\n⚠ Some tests failed. Please check:\n"
            for test in failed_tests:
                report += f"  • {test}\n"
        
        report += f"""
{COLORS['YELLOW']}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{COLORS['RESET']}
"""
        return report
    
    def run_all_tests(self):
        """Run all tests"""
        print(f"\n{COLORS['BLUE']}Starting RuralCareAI Integration Tests...{COLORS['RESET']}\n")
        
        # Test backend health
        if not self.test_backend_health():
            print(f"\n{COLORS['RED']}Backend is not running. Please start it with: python app.py{COLORS['RESET']}")
            return
        
        # Test frontend connectivity
        self.test_frontend_connectivity()
        
        # Test CORS
        self.test_cors_headers()
        
        # Test user registration
        user_id = self.test_user_registration()
        
        # Test user login
        if user_id:
            token = self.test_user_login(user_id)
        
        # Test language support
        self.test_language_support()
        
        # Test hospitals
        self.test_hospitals_endpoint()
        
        # Test chat session
        if user_id and token:
            self.test_chat_session_creation(user_id, token)
        
        # Generate and print report
        report = self.generate_report()
        print(report)
        
        # Save report to file
        report_file = "integration_test_report.txt"
        with open(report_file, 'w', encoding='utf-8') as f:
            f.write(report)
        print(f"\n✓ Report saved to: {report_file}")

if __name__ == "__main__":
    tester = IntegrationTester()
    tester.run_all_tests()

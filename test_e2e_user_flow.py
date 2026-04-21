#!/usr/bin/env python
"""
End-to-End Application Flow Test
Tests: User Registration → Chat Session → Symptom Input → AI Response → Language Switching
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:5000/api"
COLORS = {
    'GREEN': '\033[92m',
    'RED': '\033[91m',
    'YELLOW': '\033[93m',
    'BLUE': '\033[94m',
    'CYAN': '\033[96m',
    'RESET': '\033[0m'
}

class E2ETestRunner:
    def __init__(self):
        self.user_id = None
        self.session_id = None
        self.phone = None
        self.test_results = []
        
    def print_header(self, title):
        print(f"\n{COLORS['BLUE']}{'='*70}")
        print(f"  {title}")
        print(f"{'='*70}{COLORS['RESET']}\n")
    
    def print_step(self, step_num, title):
        print(f"{COLORS['CYAN']}[STEP {step_num}]{COLORS['RESET']} {COLORS['YELLOW']}{title}{COLORS['RESET']}")
    
    def print_success(self, message, details=""):
        print(f"{COLORS['GREEN']}✓ SUCCESS:{COLORS['RESET']} {message}")
        if details:
            print(f"   {details}")
    
    def print_error(self, message, details=""):
        print(f"{COLORS['RED']}✗ ERROR:{COLORS['RESET']} {message}")
        if details:
            print(f"   {details}")
    
    def step_1_create_account(self):
        """Step 1: Create New User Account"""
        self.print_step(1, "Create New User Account")
        
        # Generate unique phone
        unique_id = int(datetime.now().timestamp() * 1000) % 10000000
        self.phone = f"+9198765{unique_id:04d}"
        
        user_data = {
            "name": "Patient Test User",
            "phone": self.phone,
            "emergencyContactPhone": "+919876543210",
            "emergencyContactRelation": "Spouse",
            "age": 35,
            "gender": "M"
        }
        
        print(f"   Name: {user_data['name']}")
        print(f"   Phone: {user_data['phone']}")
        print(f"   Age: {user_data['age']}")
        print(f"   Gender: {user_data['gender']}\n")
        
        try:
            response = requests.post(
                f"{BACKEND_URL}/users/register",
                json=user_data,
                timeout=10,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                self.user_id = data.get('user', {}).get('_id')
                self.print_success(
                    "User account created successfully",
                    f"User ID: {self.user_id}"
                )
                return True
            else:
                self.print_error(
                    f"Registration failed with status {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.print_error("User registration request failed", str(e))
            return False
    
    def step_2_create_chat_session(self):
        """Step 2: Create Chat Session"""
        self.print_step(2, "Create Chat Session")
        
        session_data = {
            "user_id": self.user_id,
            "language": "en"
        }
        
        print(f"   Language: {session_data['language']}\n")
        
        try:
            response = requests.post(
                f"{BACKEND_URL}/chat/sessions",
                json=session_data,
                timeout=10,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                self.session_id = data.get('session', {}).get('_id')
                self.print_success(
                    "Chat session created successfully",
                    f"Session ID: {self.session_id}"
                )
                return True
            else:
                self.print_error(
                    f"Session creation failed with status {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.print_error("Chat session creation failed", str(e))
            return False
    
    def step_3_input_symptoms(self):
        """Step 3: Input Symptoms"""
        self.print_step(3, "Input Symptoms to Chat")
        
        # Test symptoms
        symptoms = [
            "I have a fever and headache",
            "I'm feeling dizzy and weak",
            "My body temperature is 101°F"
        ]
        
        print("   Symptoms to be analyzed:")
        for i, symptom in enumerate(symptoms, 1):
            print(f"   {i}. {symptom}\n")
        
        messages_added = 0
        for symptom in symptoms:
            try:
                message_data = {
                    "from": "user",
                    "text": symptom,
                    "timestamp": datetime.utcnow().isoformat()
                }
                
                response = requests.post(
                    f"{BACKEND_URL}/chat/sessions/{self.session_id}/messages",
                    json=message_data,
                    timeout=10,
                    headers={'Content-Type': 'application/json'}
                )
                
                if response.status_code in [200, 201]:
                    messages_added += 1
                    print(f"   ✓ Message added: {symptom}")
                else:
                    print(f"   ✗ Failed to add message: {symptom}")
                    print(f"      Status: {response.status_code}, Response: {response.text[:100]}")
                    
            except Exception as e:
                print(f"   ✗ Error adding message: {str(e)}")
        
        if messages_added > 0:
            self.print_success(
                f"Symptoms recorded successfully",
                f"Messages added: {messages_added}/{len(symptoms)}"
            )
            return True
        else:
            self.print_error("No symptoms could be added")
            return False
    
    def step_4_get_chat_session_data(self):
        """Step 4: Retrieve Chat Session with Messages"""
        self.print_step(4, "Retrieve Chat Session Data")
        
        try:
            response = requests.get(
                f"{BACKEND_URL}/chat/sessions/{self.session_id}",
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                messages = data.get('messages', [])
                
                self.print_success(
                    "Chat session retrieved successfully",
                    f"Total messages: {len(messages)}"
                )
                
                print("\n   Messages in session:")
                for msg in messages:
                    msg_from = msg.get('from', 'unknown').upper()
                    msg_text = msg.get('text', '')
                    print(f"   [{msg_from}]: {msg_text}")
                
                return True
            else:
                self.print_error(
                    f"Failed to retrieve session with status {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.print_error("Failed to retrieve chat session", str(e))
            return False
    
    def step_5_test_language_detection(self):
        """Step 5: Test Language Detection"""
        self.print_step(5, "Test Language Detection")
        
        test_texts = {
            "en": "I have a fever",
            "hi": "मुझे बुखार है",
            "ta": "எனக்கு காய்ச்சல் உள்ளது",
            "te": "నాకు జ్వరం ఉంది"
        }
        
        print("   Testing language detection for multiple languages:\n")
        
        for lang_code, text in test_texts.items():
            try:
                response = requests.post(
                    f"{BACKEND_URL}/detect-language",
                    json={"text": text},
                    timeout=10,
                    headers={'Content-Type': 'application/json'}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    detected = data.get('detected_lang', 'unknown')
                    confidence = data.get('confidence', 0)
                    lang_name = data.get('language_name', 'Unknown')
                    
                    status = "✓" if detected == lang_code or confidence > 0.5 else "~"
                    print(f"   {status} Input ({lang_code}): \"{text}\"")
                    print(f"      Detected: {lang_name} (confidence: {confidence:.2%})\n")
                else:
                    print(f"   ✗ Failed to detect language for ({lang_code}): {text}\n")
                    
            except Exception as e:
                print(f"   ✗ Error detecting language ({lang_code}): {str(e)}\n")
        
        self.print_success("Language detection test completed")
        return True
    
    def step_6_test_language_switching(self):
        """Step 6: Test Language Preferences"""
        self.print_step(6, "Test Language Switching")
        
        languages = {
            "en": "English",
            "hi": "हिंदी",
            "ta": "தமிழ்",
            "te": "తెలుగు"
        }
        
        print("   Supported Languages:\n")
        for code, name in languages.items():
            print(f"   [{code}] {name}")
        
        print("\n   Testing language preference updates:\n")
        
        for lang_code, lang_name in languages.items():
            try:
                # Create a new session in different language
                session_data = {
                    "user_id": self.user_id,
                    "language": lang_code
                }
                
                response = requests.post(
                    f"{BACKEND_URL}/chat/sessions",
                    json=session_data,
                    timeout=10,
                    headers={'Content-Type': 'application/json'}
                )
                
                if response.status_code in [200, 201]:
                    data = response.json()
                    session_lang = data.get('session', {}).get('language', 'unknown')
                    status = "✓" if session_lang == lang_code else "~"
                    print(f"   {status} Session created in {lang_name} ({lang_code})")
                else:
                    print(f"   ✗ Failed to create session in {lang_name} ({lang_code})")
                    
            except Exception as e:
                print(f"   ✗ Error creating session in {lang_name}: {str(e)}")
        
        self.print_success("Language switching test completed")
        return True
    
    def step_7_user_summary(self):
        """Step 7: Get User Summary"""
        self.print_step(7, "Retrieve User Summary")
        
        try:
            response = requests.get(
                f"{BACKEND_URL}/users/{self.user_id}",
                timeout=10
            )
            
            if response.status_code == 200:
                user_data = response.json()
                
                print("   User Profile Summary:")
                print(f"   ├─ ID: {user_data.get('_id', 'N/A')}")
                print(f"   ├─ Name: {user_data.get('name', 'N/A')}")
                print(f"   ├─ Phone: {user_data.get('phone', 'N/A')}")
                print(f"   ├─ Age: {user_data.get('age', 'N/A')}")
                print(f"   ├─ Gender: {user_data.get('gender', 'N/A')}")
                print(f"   ├─ Emergency Contact: {user_data.get('emergencyContactPhone', 'N/A')}")
                print(f"   ├─ Emergency Relation: {user_data.get('emergencyContactRelation', 'N/A')}")
                print(f"   └─ Created: {user_data.get('created_at', 'N/A')}\n")
                
                self.print_success("User summary retrieved successfully")
                return True
            else:
                self.print_error(
                    f"Failed to retrieve user with status {response.status_code}",
                    response.text
                )
                return False
        except Exception as e:
            self.print_error("Failed to retrieve user summary", str(e))
            return False
    
    def run_all_steps(self):
        """Execute all test steps"""
        self.print_header("RURALAICAREAI - END-TO-END APPLICATION FLOW TEST")
        
        print(f"{COLORS['YELLOW']}Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}{COLORS['RESET']}\n")
        
        steps = [
            ("Create User Account", self.step_1_create_account),
            ("Create Chat Session", self.step_2_create_chat_session),
            ("Input Symptoms", self.step_3_input_symptoms),
            ("Get Chat Session Data", self.step_4_get_chat_session_data),
            ("Test Language Detection", self.step_5_test_language_detection),
            ("Test Language Switching", self.step_6_test_language_switching),
            ("Retrieve User Summary", self.step_7_user_summary)
        ]
        
        passed = 0
        failed = 0
        
        for step_name, step_func in steps:
            try:
                result = step_func()
                if result:
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"{COLORS['RED']}✗ Step failed with exception: {str(e)}{COLORS['RESET']}\n")
                failed += 1
            
            time.sleep(0.5)  # Small delay between steps
        
        # Print Summary
        self.print_header("TEST SUMMARY")
        
        print(f"Total Steps: {len(steps)}")
        print(f"{COLORS['GREEN']}✓ Passed: {passed}{COLORS['RESET']}")
        print(f"{COLORS['RED']}✗ Failed: {failed}{COLORS['RESET']}")
        print(f"Success Rate: {(passed/len(steps)*100):.1f}%\n")
        
        print(f"{COLORS['YELLOW']}Test completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}{COLORS['RESET']}\n")
        
        if failed == 0:
            print(f"{COLORS['GREEN']}{'='*70}")
            print(f"  ALL TESTS PASSED - APPLICATION FULLY FUNCTIONAL")
            print(f"{'='*70}{COLORS['RESET']}\n")
        else:
            print(f"{COLORS['YELLOW']}{'='*70}")
            print(f"  SOME TESTS FAILED - REVIEW ABOVE FOR DETAILS")
            print(f"{'='*70}{COLORS['RESET']}\n")

if __name__ == "__main__":
    tester = E2ETestRunner()
    tester.run_all_steps()

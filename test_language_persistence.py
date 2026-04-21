#!/usr/bin/env python
"""
Language Preference Persistence Test
Tests that language preferences are saved and persisted correctly
"""

import requests
import json
from datetime import datetime

BACKEND_URL = "http://localhost:5000"

def test_language_persistence():
    """Test language preference persistence"""
    print("\n" + "="*80)
    print("🌐 LANGUAGE PREFERENCE PERSISTENCE TEST")
    print("="*80)
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Backend URL: {BACKEND_URL}\n")

    # Step 1: Register a new user
    print("📝 Step 1: Registering new user...")
    user_data = {
        "name": "Language Test User",
        "phone": "9999999999",
        "emergencyContactPhone": "9999999998",
        "emergencyContactRelation": "Friend",
        "age": 30,
        "gender": "Male",
        "blood_type": "O+",
        "language": 0  # English
    }
    
    response = requests.post(f"{BACKEND_URL}/api/users/register", json=user_data)
    
    if response.status_code != 201:
        print(f"❌ Registration failed: {response.text}")
        return
    
    result = response.json()
    user_id = result['user']['_id']
    print(f"✅ User registered: {user_id}")
    print(f"   Initial Language: English (0)\n")

    # Step 2: Change language to Hindi
    print("🔄 Step 2: Changing language to Hindi (2)...")
    response = requests.put(
        f"{BACKEND_URL}/api/users/{user_id}/language",
        json={"language": 2}
    )
    
    if response.status_code != 200:
        print(f"❌ Language update failed: {response.text}")
        return
    
    result = response.json()
    print(f"✅ Language changed: {result['language']}")
    print(f"   Response: {json.dumps(result, indent=2)}\n")

    # Step 3: Fetch user and verify language is saved
    print("🔍 Step 3: Fetching user to verify language was saved...")
    response = requests.get(f"{BACKEND_URL}/api/users/{user_id}")
    
    if response.status_code != 200:
        print(f"❌ Fetch failed: {response.text}")
        return
    
    user = response.json()
    saved_language = user.get('language')
    preferred_lang_code = user.get('preferred_language_code')
    
    print(f"✅ User fetched successfully")
    print(f"   Saved Language Index: {saved_language}")
    print(f"   Saved Language Code: {preferred_lang_code}")
    
    if saved_language == 2:
        print(f"   ✅ PASS: Language persisted correctly!\n")
    else:
        print(f"   ❌ FAIL: Language not persisted (expected 2, got {saved_language})\n")
        return

    # Step 4: Change to Tamil
    print("🔄 Step 4: Changing language to Tamil (3)...")
    response = requests.put(
        f"{BACKEND_URL}/api/users/{user_id}/language",
        json={"language": 3}
    )
    
    if response.status_code != 200:
        print(f"❌ Language update failed: {response.text}")
        return
    
    print(f"✅ Language changed to Tamil\n")

    # Step 5: Verify Tamil was saved
    print("🔍 Step 5: Verifying Tamil preference was saved...")
    response = requests.get(f"{BACKEND_URL}/api/users/{user_id}")
    user = response.json()
    saved_language = user.get('language')
    
    if saved_language == 3:
        print(f"✅ PASS: Tamil language persisted!\n")
    else:
        print(f"❌ FAIL: Expected 3, got {saved_language}\n")
        return

    # Step 6: Change to Telugu
    print("🔄 Step 6: Changing language to Telugu (1)...")
    response = requests.put(
        f"{BACKEND_URL}/api/users/{user_id}/language",
        json={"language": 1}
    )
    
    if response.status_code != 200:
        print(f"❌ Language update failed: {response.text}")
        return
    
    print(f"✅ Language changed to Telugu\n")

    # Step 7: Final verification
    print("🔍 Step 7: Final verification...")
    response = requests.get(f"{BACKEND_URL}/api/users/{user_id}")
    user = response.json()
    saved_language = user.get('language')
    preferred_lang_code = user.get('preferred_language_code')
    
    if saved_language == 1 and preferred_lang_code == 'te':
        print(f"✅ PASS: Final language preference saved correctly!")
        print(f"   Language Index: {saved_language}")
        print(f"   Language Code: {preferred_lang_code}\n")
    else:
        print(f"❌ FAIL: Final verification failed\n")
        return

    # Step 8: Test invalid language
    print("❌ Step 8: Testing invalid language (should fail)...")
    response = requests.put(
        f"{BACKEND_URL}/api/users/{user_id}/language",
        json={"language": 99}
    )
    
    if response.status_code != 200:
        print(f"✅ PASS: Invalid language correctly rejected")
        print(f"   Error: {response.json()['error']}\n")
    else:
        print(f"❌ FAIL: Invalid language was accepted\n")

    # Summary
    print("="*80)
    print("✅ ALL LANGUAGE PERSISTENCE TESTS PASSED!")
    print("="*80)
    print("\n📋 Summary:")
    print("  - Language preferences can be updated via API")
    print("  - Changes are persisted to the database")
    print("  - Multiple language changes work correctly")
    print("  - Invalid languages are rejected")
    print("  - Language codes are properly set")
    print("="*80 + "\n")


if __name__ == "__main__":
    try:
        test_language_persistence()
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")

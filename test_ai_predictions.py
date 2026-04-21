#!/usr/bin/env python
"""
AI Prediction Test Suite
Tests all 16 prediction cases and shows results
"""

import requests
import json
from datetime import datetime

# API Configuration
BACKEND_URL = "http://localhost:5000"
API_ENDPOINT = f"{BACKEND_URL}/api/chat/predict"

# Test cases
TEST_CASES = [
    {
        "id": 1,
        "input": "I have fever, cough and body pain",
        "expected_disease": "Viral Influenza (Flu Infection)",
        "min_confidence": 90,
        "severity": "moderate"
    },
    {
        "id": 2,
        "input": "My throat is sore and I have fever",
        "expected_disease": "Pharyngitis/Throat Infection",
        "min_confidence": 80,
        "severity": "mild"
    },
    {
        "id": 3,
        "input": "I have loose motions, nausea and fever",
        "expected_disease": "Gastroenteritis (Food Poisoning/Viral)",
        "min_confidence": 85,
        "severity": "moderate"
    },
    {
        "id": 4,
        "input": "I'm itching and have rash on my skin",
        "expected_disease": "Allergic Dermatitis/Skin Infection",
        "min_confidence": 80,
        "severity": "mild"
    },
    {
        "id": 5,
        "input": "Burning urination and fever",
        "expected_disease": "Urinary Tract Infection (UTI)",
        "min_confidence": 83,
        "severity": "mild"
    },
    {
        "id": 6,
        "input": "I have severe headache, fever and feeling dizzy",
        "expected_disease": "Dengue/Malaria (Suspected)",
        "min_confidence": 75,
        "severity": "high"
    },
    {
        "id": 7,
        "input": "I have breathing difficulty and persistent cough",
        "expected_disease": "Bronchitis/Respiratory Infection",
        "min_confidence": 80,
        "severity": "moderate"
    },
    {
        "id": 8,
        "input": "I have abdominal pain and nausea",
        "expected_disease": "Gastroesophageal Reflux (GERD)/Acidity",
        "min_confidence": 78,
        "severity": "mild"
    },
    {
        "id": 9,
        "input": "fever and cough",
        "expected_disease": "Common Cold/Viral Infection",
        "min_confidence": 85,
        "severity": "mild"
    },
    {
        "id": 10,
        "input": "headache and shivering chills",
        "expected_disease": "Migraine/Common Cold",
        "min_confidence": 80,
        "severity": "mild"
    },
    {
        "id": 11,
        "input": "I have fever",
        "expected_disease": "Viral Fever",
        "min_confidence": 72,
        "severity": "mild"
    },
    {
        "id": 12,
        "input": "persistent cough",
        "expected_disease": "Cough/Respiratory Condition",
        "min_confidence": 70,
        "severity": "mild"
    },
    {
        "id": 13,
        "input": "headache",
        "expected_disease": "Headache/Migraine",
        "min_confidence": 72,
        "severity": "mild"
    },
    {
        "id": 14,
        "input": "I'm very tired and have fever",
        "expected_disease": "Viral Infection/General Malaise",
        "min_confidence": 75,
        "severity": "mild"
    },
    {
        "id": 15,
        "input": "I feel bad",
        "expected_disease": "General Viral Infection",
        "min_confidence": 60,
        "severity": "mild"
    },
    {
        "id": 16,
        "input": "I have severe chest pain and can't breathe",
        "expected_disease": "Possible Cardiac Emergency",
        "min_confidence": 90,
        "severity": "critical"
    }
]


def check_backend_health():
    """Check if backend is running"""
    try:
        response = requests.get(f"{BACKEND_URL}/api/health", timeout=5)
        return response.status_code == 200
    except:
        return False


def test_prediction(symptom_text):
    """Test a single prediction"""
    try:
        response = requests.post(
            API_ENDPOINT,
            json={"symptoms": symptom_text},
            timeout=10
        )
        if response.status_code == 200:
            return response.json()
        return None
    except Exception as e:
        print(f"Error: {e}")
        return None


def run_tests():
    """Run all test cases"""
    print("\n" + "="*80)
    print("AI PREDICTION TEST SUITE")
    print("="*80)
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Backend URL: {BACKEND_URL}")
    print("="*80 + "\n")

    # Check backend
    print("🔍 Checking backend health...")
    if not check_backend_health():
        print("❌ Backend is not running! Start with: python backend/app.py")
        return

    print("✅ Backend is running\n")

    results = []
    passed = 0
    failed = 0

    print("Running tests...\n")
    print("-" * 80)

    for test in TEST_CASES:
        test_id = test["id"]
        symptom_input = test["input"]
        expected_disease = test["expected_disease"]
        min_confidence = test["min_confidence"]
        expected_severity = test["severity"]

        print(f"\n📋 Test #{test_id}: {symptom_input[:50]}...")

        # Get prediction
        prediction = test_prediction(symptom_input)

        if not prediction:
            print("   ❌ FAIL - No response from API")
            failed += 1
            results.append({
                "id": test_id,
                "input": symptom_input,
                "status": "FAIL",
                "reason": "No API response"
            })
            continue

        # Extract result
        disease = prediction.get("disease", "")
        confidence = prediction.get("confidence", 0)
        severity = prediction.get("severity", "")
        is_emergency = prediction.get("isEmergency", False)
        detected_symptoms = prediction.get("detected_symptoms", [])

        print(f"   📌 Disease: {disease}")
        print(f"   📊 Confidence: {confidence}%")
        print(f"   🎯 Severity: {severity}")
        if detected_symptoms:
            print(f"   🔍 Detected: {', '.join(detected_symptoms)}")

        # Check if test passed
        disease_match = expected_disease.lower() in disease.lower() or disease.lower() in expected_disease.lower()
        confidence_ok = confidence >= min_confidence
        severity_match = severity == expected_severity

        if disease_match and confidence_ok and severity_match:
            print(f"   ✅ PASS")
            passed += 1
            results.append({
                "id": test_id,
                "input": symptom_input,
                "status": "PASS",
                "disease": disease,
                "confidence": confidence
            })
        else:
            print(f"   ❌ FAIL")
            if not disease_match:
                print(f"      - Disease mismatch: Expected '{expected_disease}' but got '{disease}'")
            if not confidence_ok:
                print(f"      - Low confidence: {confidence}% (minimum: {min_confidence}%)")
            if not severity_match:
                print(f"      - Severity mismatch: Expected '{expected_severity}' but got '{severity}'")
            failed += 1
            results.append({
                "id": test_id,
                "input": symptom_input,
                "status": "FAIL",
                "expected": expected_disease,
                "actual": disease,
                "confidence": confidence
            })

    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    print(f"Total Tests: {len(TEST_CASES)}")
    print(f"✅ Passed: {passed}")
    print(f"❌ Failed: {failed}")
    success_rate = (passed / len(TEST_CASES)) * 100
    print(f"📊 Success Rate: {success_rate:.1f}%")
    print("="*80)

    # Results table
    print("\n📋 DETAILED RESULTS TABLE\n")
    print(f"{'#':<3} {'Status':<8} {'Input':<30} {'Disease':<35} {'Confidence':<12}")
    print("-" * 90)

    for result in results:
        status = "✅ PASS" if result["status"] == "PASS" else "❌ FAIL"
        input_text = result["input"][:28] + ".." if len(result["input"]) > 30 else result["input"]
        
        if result["status"] == "PASS":
            disease = result["disease"][:33] + ".." if len(result["disease"]) > 35 else result["disease"]
            confidence = f"{result['confidence']}%"
        else:
            disease = result.get("actual", "N/A")[:33] + ".." if len(result.get("actual", "")) > 35 else result.get("actual", "N/A")
            confidence = f"{result.get('confidence', 'N/A')}%"

        print(f"{result['id']:<3} {status:<8} {input_text:<30} {disease:<35} {confidence:<12}")

    print("\n" + "="*80)

    # Additional info
    if failed == 0:
        print("🎉 ALL TESTS PASSED!")
    else:
        print(f"⚠️  {failed} tests failed. Review the results above.")

    print("="*80 + "\n")


if __name__ == "__main__":
    run_tests()

#!/usr/bin/env python
"""
Multilingual AI Prediction Test Suite
Tests predictions in English, Hindi, Tamil, and Telugu
"""

import requests
import json
from datetime import datetime

# API Configuration
BACKEND_URL = "http://localhost:5000"
API_ENDPOINT = f"{BACKEND_URL}/api/chat/predict"

# Multilingual test cases
MULTILINGUAL_TESTS = [
    # English Tests
    {
        "id": 1,
        "language": "English",
        "lang_code": "en",
        "input": "I have fever, cough and body pain",
        "expected_disease": "Viral Influenza (Flu Infection)",
        "min_confidence": 90,
        "severity": "moderate"
    },
    {
        "id": 2,
        "language": "English",
        "lang_code": "en",
        "input": "My throat is sore and I have fever",
        "expected_disease": "Pharyngitis/Throat Infection",
        "min_confidence": 80,
        "severity": "mild"
    },
    {
        "id": 3,
        "language": "English",
        "lang_code": "en",
        "input": "I have loose motions, nausea and fever",
        "expected_disease": "Gastroenteritis",
        "min_confidence": 85,
        "severity": "moderate"
    },

    # Hindi Tests
    {
        "id": 4,
        "language": "Hindi",
        "lang_code": "hi",
        "input": "मुझे बुखार, खांसी और शरीर दर्द है",
        "expected_disease": "वायरल इनफ्लूएंजा",
        "min_confidence": 90,
        "severity": "moderate",
        "translation": "I have fever, cough and body pain"
    },
    {
        "id": 5,
        "language": "Hindi",
        "lang_code": "hi",
        "input": "मेरा गला दर्द करता है और बुखार है",
        "expected_disease": "फेरिंजाइटिस",
        "min_confidence": 80,
        "severity": "mild",
        "translation": "My throat is sore and I have fever"
    },
    {
        "id": 6,
        "language": "Hindi",
        "lang_code": "hi",
        "input": "मुझे दस्त, मतली और बुखार है",
        "expected_disease": "गैस्ट्रोएंटेराइटिस",
        "min_confidence": 85,
        "severity": "moderate",
        "translation": "I have loose motions, nausea and fever"
    },
    {
        "id": 7,
        "language": "Hindi",
        "lang_code": "hi",
        "input": "मुझे बुखार है",
        "expected_disease": "वायरल बुखार",
        "min_confidence": 72,
        "severity": "mild",
        "translation": "I have fever"
    },
    {
        "id": 8,
        "language": "Hindi",
        "lang_code": "hi",
        "input": "मेरे को सिरदर्द है",
        "expected_disease": "सिरदर्द",
        "min_confidence": 72,
        "severity": "mild",
        "translation": "I have a headache"
    },

    # Tamil Tests
    {
        "id": 9,
        "language": "Tamil",
        "lang_code": "ta",
        "input": "எனக்கு காய்ச்சல், இருமல் மற்றும் உடல் வலி உள்ளது",
        "expected_disease": "வைரஸ் இன்ஃப்ளூவன்ஸா",
        "min_confidence": 90,
        "severity": "moderate",
        "translation": "I have fever, cough and body pain"
    },
    {
        "id": 10,
        "language": "Tamil",
        "lang_code": "ta",
        "input": "எனக்கு தொண்டை வலி மற்றும் காய்ச்சல் உள்ளது",
        "expected_disease": "தொண்டை தொற்று",
        "min_confidence": 80,
        "severity": "mild",
        "translation": "My throat is sore and I have fever"
    },
    {
        "id": 11,
        "language": "Tamil",
        "lang_code": "ta",
        "input": "எனக்கு வயிற்றுப்போக்கு, குமட்டல் மற்றும் காய்ச்சல் உள்ளது",
        "expected_disease": "வயிற்று தொற்று",
        "min_confidence": 85,
        "severity": "moderate",
        "translation": "I have loose motions, nausea and fever"
    },
    {
        "id": 12,
        "language": "Tamil",
        "lang_code": "ta",
        "input": "எனக்கு கடுமையான இருமல் உள்ளது",
        "expected_disease": "சுவாசக் கோளாறு",
        "min_confidence": 70,
        "severity": "mild",
        "translation": "I have severe cough"
    },
    {
        "id": 13,
        "language": "Tamil",
        "lang_code": "ta",
        "input": "எனக்கு தோல் சொறி மற்றும் அரிப்பு உள்ளது",
        "expected_disease": "ஒவ்வாமை தோல்",
        "min_confidence": 80,
        "severity": "mild",
        "translation": "I have rash and itching on skin"
    },

    # Telugu Tests
    {
        "id": 14,
        "language": "Telugu",
        "lang_code": "te",
        "input": "నాకు జ్వరం, దగ్గు మరియు శరీర నొప్పి ఉంది",
        "expected_disease": "వైరల్ ఇన్ఫ్లూయెంజా",
        "min_confidence": 90,
        "severity": "moderate",
        "translation": "I have fever, cough and body pain"
    },
    {
        "id": 15,
        "language": "Telugu",
        "lang_code": "te",
        "input": "నాకు గొంతు నొప్పి మరియు జ్వరం ఉంది",
        "expected_disease": "గుండెర్ అంటువ్యాధి",
        "min_confidence": 80,
        "severity": "mild",
        "translation": "My throat is sore and I have fever"
    },
    {
        "id": 16,
        "language": "Telugu",
        "lang_code": "te",
        "input": "నాకు విరేచనం, వికారం మరియు జ్వరం ఉంది",
        "expected_disease": "గ్యాస్ట్రోఎంటెరిటిస్",
        "min_confidence": 85,
        "severity": "moderate",
        "translation": "I have loose motions, nausea and fever"
    },
    {
        "id": 17,
        "language": "Telugu",
        "lang_code": "te",
        "input": "నాకు తలనొప్పి ఉంది",
        "expected_disease": "తలనొప్పి",
        "min_confidence": 72,
        "severity": "mild",
        "translation": "I have a headache"
    },
    {
        "id": 18,
        "language": "Telugu",
        "lang_code": "te",
        "input": "నాకు శ్వాస సమస్య మరియు దగ్గు ఉంది",
        "expected_disease": "శ్వాసనాళ్ల",
        "min_confidence": 80,
        "severity": "moderate",
        "translation": "I have breathing difficulty and cough"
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


def check_disease_match(expected, actual):
    """Check if expected disease is in actual response"""
    expected_lower = expected.lower()
    actual_lower = actual.lower()
    
    # Check for key words from expected disease
    keywords = expected_lower.split()
    for keyword in keywords:
        if len(keyword) > 2 and keyword in actual_lower:
            return True
    
    # Check reverse
    return expected_lower in actual_lower or actual_lower in expected_lower


def run_multilingual_tests():
    """Run all multilingual test cases"""
    print("\n" + "="*100)
    print("🌍 MULTILINGUAL AI PREDICTION TEST SUITE")
    print("="*100)
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Backend URL: {BACKEND_URL}")
    print(f"Supported Languages: English (en), Hindi (hi), Tamil (ta), Telugu (te)")
    print("="*100 + "\n")

    # Check backend
    print("🔍 Checking backend health...")
    if not check_backend_health():
        print("❌ Backend is not running! Start with: python backend/app.py")
        return

    print("✅ Backend is running\n")

    results = []
    passed = 0
    failed = 0
    language_stats = {}

    print("Running multilingual tests...\n")
    print("-" * 100)

    for test in MULTILINGUAL_TESTS:
        test_id = test["id"]
        language = test["language"]
        lang_code = test["lang_code"]
        symptom_input = test["input"]
        expected_disease = test["expected_disease"]
        min_confidence = test["min_confidence"]
        expected_severity = test["severity"]
        translation = test.get("translation", "")

        # Initialize language stats
        if language not in language_stats:
            language_stats[language] = {"passed": 0, "failed": 0}

        print(f"\n📋 Test #{test_id}: {language} - {translation[:40]}...")
        if translation:
            print(f"   Input: {symptom_input}")

        # Get prediction
        prediction = test_prediction(symptom_input)

        if not prediction:
            print("   ❌ FAIL - No response from API")
            failed += 1
            language_stats[language]["failed"] += 1
            results.append({
                "id": test_id,
                "language": language,
                "input": symptom_input,
                "status": "FAIL",
                "reason": "No API response"
            })
            continue

        # Extract result
        disease = prediction.get("disease", "")
        confidence = prediction.get("confidence", 0)
        severity = prediction.get("severity", "")
        detected_lang = prediction.get("language", "unknown")
        detected_symptoms = prediction.get("detected_symptoms", [])

        print(f"   🏥 Disease: {disease}")
        print(f"   📊 Confidence: {confidence}%")
        print(f"   🎯 Severity: {severity}")
        print(f"   🗣️  Language Detected: {detected_lang}")
        if detected_symptoms:
            print(f"   🔍 Symptoms: {', '.join(detected_symptoms)}")

        # Check if test passed
        disease_match = check_disease_match(expected_disease, disease)
        confidence_ok = confidence >= min_confidence
        severity_match = severity == expected_severity
        language_match = detected_lang == lang_code or detected_lang == language.lower()[:2]

        if disease_match and confidence_ok and severity_match and language_match:
            print(f"   ✅ PASS")
            passed += 1
            language_stats[language]["passed"] += 1
            results.append({
                "id": test_id,
                "language": language,
                "input": symptom_input,
                "status": "PASS",
                "disease": disease,
                "confidence": confidence
            })
        else:
            print(f"   ❌ FAIL")
            if not disease_match:
                print(f"      - Disease: Expected '{expected_disease}' but got '{disease}'")
            if not confidence_ok:
                print(f"      - Confidence: {confidence}% (min: {min_confidence}%)")
            if not severity_match:
                print(f"      - Severity: Expected '{expected_severity}' but got '{severity}'")
            if not language_match:
                print(f"      - Language: Expected '{lang_code}' but detected '{detected_lang}'")
            failed += 1
            language_stats[language]["failed"] += 1
            results.append({
                "id": test_id,
                "language": language,
                "input": symptom_input,
                "status": "FAIL",
                "expected": expected_disease,
                "actual": disease
            })

    # Summary
    print("\n" + "="*100)
    print("TEST SUMMARY")
    print("="*100)
    print(f"Total Tests: {len(MULTILINGUAL_TESTS)}")
    print(f"✅ Passed: {passed}")
    print(f"❌ Failed: {failed}")
    success_rate = (passed / len(MULTILINGUAL_TESTS)) * 100
    print(f"📊 Overall Success Rate: {success_rate:.1f}%")
    print("="*100)

    # Language-wise stats
    print("\n🌍 LANGUAGE-WISE BREAKDOWN")
    print("-" * 50)
    for language, stats in sorted(language_stats.items()):
        total = stats["passed"] + stats["failed"]
        lang_rate = (stats["passed"] / total) * 100 if total > 0 else 0
        print(f"{language:12} - ✅ {stats['passed']:2}/{total} ({lang_rate:5.1f}%)")
    print("-" * 50)

    # Results table
    print("\n📋 DETAILED RESULTS TABLE\n")
    print(f"{'#':<3} {'Language':<10} {'Status':<8} {'Input':<35} {'Disease':<30} {'Conf':<6}")
    print("-" * 95)

    for result in results:
        status = "✅ PASS" if result["status"] == "PASS" else "❌ FAIL"
        language = result["language"][:9]
        input_text = result["input"][:33] + ".." if len(result["input"]) > 35 else result["input"]
        
        if result["status"] == "PASS":
            disease = result["disease"][:28] + ".." if len(result["disease"]) > 30 else result["disease"]
            confidence = f"{result['confidence']}%"
        else:
            disease = result.get("actual", "N/A")[:28] + ".." if len(result.get("actual", "")) > 30 else result.get("actual", "N/A")
            confidence = "N/A"

        print(f"{result['id']:<3} {language:<10} {status:<8} {input_text:<35} {disease:<30} {confidence:<6}")

    print("\n" + "="*100)

    # Final status
    if failed == 0:
        print("🎉 ALL MULTILINGUAL TESTS PASSED!")
        print("✅ AI predictions work correctly in all 4 languages")
        print("✅ Diagnoses are returned in the input language")
        print("✅ Language detection is accurate")
    else:
        print(f"⚠️  {failed} tests failed.")
        print("Review the results above for details.")

    print("="*100 + "\n")


if __name__ == "__main__":
    run_multilingual_tests()

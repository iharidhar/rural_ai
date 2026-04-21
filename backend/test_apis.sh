#!/bin/bash
# API Testing Commands using curl
# Copy and paste these commands to test each endpoint

BASE_URL="http://localhost:5000/api"

echo "RuralCareAI Backend API - Testing Commands"
echo "=========================================="

# ===== HEALTH CHECK =====
echo -e "\n1. Health Check"
echo "Command:"
echo "curl -X GET $BASE_URL/health"
echo ""
curl -X GET $BASE_URL/health | jq '.'

# ===== USER REGISTRATION =====
echo -e "\n\n2. Register User"
echo "Command:"
echo "curl -X POST $BASE_URL/users/register -H 'Content-Type: application/json' -d '{...}'"
echo ""
curl -X POST $BASE_URL/users/register \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Test User",
    "phone": "9876543210",
    "age": 35,
    "gender": "M",
    "blood": "O+",
    "language": "en",
    "email": "test@example.com",
    "emergencyContactPhone": "9876543211",
    "relation": "Friend"
  }' | jq '.'

# ===== USER LOGIN =====
echo -e "\n\n3. Login User"
echo "Command:"
echo "curl -X POST $BASE_URL/users/login -H 'Content-Type: application/json' -d '{\"phone\":\"9876543210\"}'"
echo ""
curl -X POST $BASE_URL/users/login \
  -H 'Content-Type: application/json' \
  -d '{"phone":"9876543210"}' | jq '.'

# ===== LANGUAGE DETECTION =====
echo -e "\n\n4. Detect Language"
echo "Command:"
echo "curl -X POST $BASE_URL/detect-language -H 'Content-Type: application/json' -d '{\"text\":\"నా తలకు నొప్పి ఉంది\"}'"
echo ""
curl -X POST $BASE_URL/detect-language \
  -H 'Content-Type: application/json' \
  -d '{"text":"నా తలకు నొప్పి ఉంది"}' | jq '.'

# ===== TRANSLATION ENGLISH TO TELUGU =====
echo -e "\n\n5. Translate English to Telugu"
echo "Command:"
echo "curl -X POST $BASE_URL/translate -H 'Content-Type: application/json' -d '{\"text\":\"I have a headache\",\"sourceLang\":\"en\",\"targetLang\":\"te\"}'"
echo ""
curl -X POST $BASE_URL/translate \
  -H 'Content-Type: application/json' \
  -d '{"text":"I have a headache","sourceLang":"en","targetLang":"te"}' | jq '.'

# ===== TRANSLATION TELUGU TO ENGLISH =====
echo -e "\n\n6. Translate Telugu to English"
echo "Command:"
echo "curl -X POST $BASE_URL/translate -H 'Content-Type: application/json' -d '{\"text\":\"నా తలకు నొప్పి ఉంది\",\"sourceLang\":\"te\",\"targetLang\":\"en\"}'"
echo ""
curl -X POST $BASE_URL/translate \
  -H 'Content-Type: application/json' \
  -d '{"text":"నా తలకు నొప్పి ఉంది","sourceLang":"te","targetLang":"en"}' | jq '.'

# ===== DIAGNOSIS =====
echo -e "\n\n7. Get Diagnosis"
echo "Command:"
echo "curl -X POST $BASE_URL/diagnose -H 'Content-Type: application/json' -d '{\"symptoms\":\"I have fever and cough\"}'"
echo ""
curl -X POST $BASE_URL/diagnose \
  -H 'Content-Type: application/json' \
  -d '{"symptoms":"I have fever and cough"}' | jq '.'

# ===== TEXT-TO-SPEECH =====
echo -e "\n\n8. Text-to-Speech (Telugu)"
echo "Command:"
echo "curl -X POST $BASE_URL/tts -H 'Content-Type: application/json' -d '{\"text\":\"మీకు జ్వరం ఉంది\",\"lang\":\"te\"}' --output speech.mp3"
echo ""
curl -X POST $BASE_URL/tts \
  -H 'Content-Type: application/json' \
  -d '{"text":"మీకు జ్వరం ఉంది","lang":"te"}' \
  --output speech.mp3 && echo "Audio saved as speech.mp3" || echo "Failed to generate audio"

# ===== HOSPITALS NEARBY =====
echo -e "\n\n9. Find Nearby Hospitals"
echo "Command:"
echo "curl -X GET '$BASE_URL/hospitals/nearby?lat=17.3850&lon=78.4867&radius=10'"
echo ""
curl -X GET "$BASE_URL/hospitals/nearby?lat=17.3850&lon=78.4867&radius=10" | jq '.'

# ===== EMERGENCY ALERT =====
echo -e "\n\n10. Create Emergency Alert"
echo "Command:"
echo "curl -X POST $BASE_URL/emergencies -H 'Content-Type: application/json' -d '{...}'"
echo ""
curl -X POST $BASE_URL/emergencies \
  -H 'Content-Type: application/json' \
  -d '{
    "user_id": "USER_ID",
    "location": "17.3850,78.4867",
    "severity": "moderate",
    "description": "Severe chest pain"
  }' | jq '.'

echo -e "\n\n=========================================="
echo "Testing completed!"

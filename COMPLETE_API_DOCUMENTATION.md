# Complete API Documentation - RuralCareAI Backend

## 🚀 Quick Start

**Backend URL:** `http://localhost:5000`  
**API Base:** `http://localhost:5000/api`

### Health Check
```bash
curl http://localhost:5000/api/health
```

---

## 🔐 Authentication APIs

### 1. Register User
**Endpoint:** `POST /api/users/register`

**Request:**
```json
{
  "name": "John Doe",
  "phone": "9876543210",
  "age": 35,
  "gender": "M",
  "blood": "O+",
  "language": "en",
  "email": "john@example.com",
  "emergencyContactPhone": "9876543211",
  "relation": "Friend"
}
```

**Response (201):**
```json
{
  "success": true,
  "user_id": "ObjectId(...)",
  "message": "User registered successfully"
}
```

### 2. Login User
**Endpoint:** `POST /api/users/login`

**Request:**
```json
{
  "phone": "9876543210"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "ObjectId(...)",
    "name": "John Doe",
    "phone": "9876543210",
    "email": "john@example.com"
  },
  "message": "Login successful"
}
```

### 3. Get User Profile
**Endpoint:** `GET /api/users/{userId}`

**Response (200):**
```json
{
  "id": "ObjectId(...)",
  "name": "John Doe",
  "phone": "9876543210",
  "age": 35,
  "gender": "M",
  "blood": "O+",
  "email": "john@example.com",
  "emergencyContactPhone": "9876543211"
}
```

### 4. Update User Profile
**Endpoint:** `PUT /api/users/{userId}`

**Request:**
```json
{
  "age": 36,
  "email": "newemail@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {...},
  "message": "Profile updated successfully"
}
```

---

## 🗣️ Translation & Language APIs

### 5. Translate Text
**Endpoint:** `POST /api/translate`

**Request:**
```json
{
  "text": "I have a headache",
  "sourceLang": "en",
  "targetLang": "te"
}
```

**Response (200):**
```json
{
  "translated_text": "నాకు తలకు నొప్పి ఉంది",
  "source_lang": "en",
  "target_lang": "te",
  "confidence": 0.95
}
```

### 6. Detect Language
**Endpoint:** `POST /api/detect-language`

**Request:**
```json
{
  "text": "నా తలకు నొప్పి ఉంది"
}
```

**Response (200):**
```json
{
  "detected_lang": "te",
  "language_name": "Telugu",
  "confidence": 0.98,
  "all_probabilities": {
    "te": 0.98,
    "hi": 0.015,
    "ta": 0.005
  }
}
```

### 7. Text-to-Speech
**Endpoint:** `POST /api/tts`

**Request:**
```json
{
  "text": "మీకు జ్వరం ఉంది",
  "lang": "te"
}
```

**Response (200):**
- Returns MP3 audio file (binary)
- Content-Type: `audio/mpeg`

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"మీకు జ్వరం ఉంది","lang":"te"}' \
  --output speech.mp3
```

### 8. Speech-to-Text
**Endpoint:** `POST /api/stt`

**Request:** FormData
```
file: <audio.wav>
lang: te
```

**Response (200):**
```json
{
  "text": "నా తలకు నొప్పి ఉంది",
  "language": "te",
  "confidence": 0.92
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/stt \
  -F "file=@audio.wav" \
  -F "lang=te"
```

---

## 🏥 Diagnosis APIs

### 9. Get Diagnosis
**Endpoint:** `POST /api/diagnose`

**Request:**
```json
{
  "symptoms": "I have high fever, body ache, and cough for 2 days"
}
```

**Response (200):**
```json
{
  "disease": "Viral Influenza",
  "confidence": 87.5,
  "severity": "moderate_confidence",
  "advice": "Rest completely, drink 3-4 liters of fluids daily, take paracetamol for fever. Isolate for 5-7 days to prevent spread.",
  "models_agreement": ["svm", "xgboost"],
  "all_predictions": {
    "svm": "Viral Influenza",
    "xgboost": "Viral Influenza",
    "random_forest": "Common Cold"
  },
  "all_confidences": {
    "svm": 87.5,
    "xgboost": 85.2,
    "random_forest": 78.9
  }
}
```

---

## 📋 Consultation APIs

### 10. Create Consultation
**Endpoint:** `POST /api/consultations`

**Request:**
```json
{
  "user_id": "ObjectId(...)",
  "symptoms": "fever and cough",
  "diagnosis": "Viral Influenza"
}
```

**Response (201):**
```json
{
  "message": "Consultation created successfully",
  "consultation_id": "ObjectId(...)"
}
```

### 11. Get User Consultations
**Endpoint:** `GET /api/consultations/user/{userId}?limit=10&skip=0`

**Response (200):**
```json
{
  "consultations": [
    {
      "id": "ObjectId(...)",
      "user_id": "ObjectId(...)",
      "symptoms": "fever and cough",
      "diagnosis": "Viral Influenza",
      "created_at": "2026-04-19T10:30:00Z"
    }
  ]
}
```

### 12. Get Single Consultation
**Endpoint:** `GET /api/consultations/{consultationId}`

**Response (200):**
```json
{
  "id": "ObjectId(...)",
  "user_id": "ObjectId(...)",
  "symptoms": "fever and cough",
  "diagnosis": "Viral Influenza",
  "confidence": 87,
  "advice": "Rest completely...",
  "created_at": "2026-04-19T10:30:00Z"
}
```

---

## 🏥 Hospital APIs

### 13. Find Nearby Hospitals
**Endpoint:** `GET /api/hospitals/nearby?lat={latitude}&lon={longitude}&radius={km}`

**Query Parameters:**
- `lat` (required): Latitude (e.g., 17.3850)
- `lon` (required): Longitude (e.g., 78.4867)
- `radius` (optional): Search radius in km (default: 10)

**Response (200):**
```json
{
  "hospitals": [
    {
      "id": "ObjectId(...)",
      "name": "Apollo Hospital Hyderabad",
      "lat": 17.3891,
      "lon": 78.4803,
      "distance": 0.8,
      "address": "Jubilee Hills, Hyderabad",
      "phone": "+91-40-23607777",
      "specialities": ["Emergency", "Cardiology", "Neurology"]
    }
  ]
}
```

**cURL Example:**
```bash
curl "http://localhost:5000/api/hospitals/nearby?lat=17.3850&lon=78.4867&radius=10"
```

---

## 🚨 Emergency APIs

### 14. Create Emergency Alert
**Endpoint:** `POST /api/emergencies`

**Request:**
```json
{
  "user_id": "ObjectId(...)",
  "location": "17.3850,78.4867",
  "severity": "critical",
  "description": "Chest pain and difficulty breathing"
}
```

**Response (201):**
```json
{
  "emergency_id": "ObjectId(...)",
  "nearest_hospital": {
    "name": "Apollo Hospital",
    "distance": 2.5,
    "eta": 8,
    "phone": "+91-40-23607777"
  },
  "alert_sent": true,
  "message": "Emergency services alerted"
}
```

### 15. Get Emergency Status
**Endpoint:** `GET /api/emergencies/{emergencyId}`

**Response (200):**
```json
{
  "id": "ObjectId(...)",
  "user_id": "ObjectId(...)",
  "status": "in_progress",
  "location": "17.3850,78.4867",
  "severity": "critical",
  "nearest_hospital": "Apollo Hospital",
  "created_at": "2026-04-19T10:30:00Z"
}
```

---

## 🏥 Health Check APIs

### 16. API Health Check
**Endpoint:** `GET /api/health`

**Response (200):**
```json
{
  "status": "ok",
  "message": "RuralCareAI Backend API is running",
  "timestamp": "2026-04-19T10:30:00Z",
  "version": "1.0.0"
}
```

### 17. System Status
**Endpoint:** `GET /api/status`

**Response (200):**
```json
{
  "status": "operational",
  "services": {
    "users": "operational",
    "consultations": "operational",
    "emergencies": "operational",
    "hospitals": "operational",
    "database": "operational"
  },
  "timestamp": "2026-04-19T10:30:00Z"
}
```

### 18. Language Service Health
**Endpoint:** `GET /api/languages/health`

**Response (200):**
```json
{
  "status": "Language service running",
  "supported_languages": ["English", "Telugu", "Hindi", "Tamil", "Kannada", "Malayalam"],
  "features": ["translation", "tts", "stt", "language_detection"]
}
```

---

## 🧪 Testing All APIs

### Python Script
```bash
cd backend
python test_all_apis.py
```

### Bash Script
```bash
cd backend
bash test_apis.sh
```

### Windows Batch
```cmd
cd backend
test_apis.bat
```

### Manual Testing with cURL
```bash
# Test health
curl http://localhost:5000/api/health

# Test translation
curl -X POST http://localhost:5000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"test","sourceLang":"en","targetLang":"te"}'

# Test diagnosis
curl -X POST http://localhost:5000/api/diagnose \
  -H "Content-Type: application/json" \
  -d '{"symptoms":"fever and cough"}'
```

---

## 📊 Language Codes

| Language | Code | Native Name |
|----------|------|-------------|
| English | en | English |
| Telugu | te | తెలుగు |
| Hindi | hi | हिंदी |
| Tamil | ta | தமிழ் |
| Kannada | kn | ಕನ್ನಡ |
| Malayalam | ml | മലയാളം |

---

## ⚠️ Error Responses

### 400 - Bad Request
```json
{
  "error": "Missing required field: symptoms"
}
```

### 401 - Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 404 - Not Found
```json
{
  "error": "User not found"
}
```

### 500 - Server Error
```json
{
  "error": "Internal server error: [detailed message]"
}
```

---

## 🔄 Common Workflows

### Workflow 1: Complete Voice Diagnosis
1. User speaks in Telugu
2. Call `/api/stt` to convert speech to text
3. Call `/api/translate` to convert Telugu text to English
4. Call `/api/diagnose` with English symptoms
5. Call `/api/translate` to convert diagnosis back to Telugu
6. Call `/api/tts` to generate Telugu audio output
7. Call `/api/consultations` to save the consultation

### Workflow 2: Emergency Response
1. User clicks emergency button
2. Call `/api/emergencies` to create alert
3. System calls `/api/hospitals/nearby` to find closest hospital
4. Notification sent to hospital
5. ETA provided to user
6. Ambulance dispatched

### Workflow 3: User Consultation History
1. User logs in: `/api/users/login`
2. Get user profile: `/api/users/{userId}`
3. Get consultations: `/api/consultations/user/{userId}`
4. Display consultation history to user

---

## 🚀 Deployment Notes

- All endpoints use CORS enabled for frontend access
- Authentication optional for most endpoints (add in production)
- Models are cached after first use
- First API call takes longer (model loading)
- All sensitive data encrypted in MongoDB

---

## 📞 Support

For issues or questions:
1. Check backend logs: `python app.py` output
2. Verify MongoDB connection
3. Check API response status codes
4. Review error message details
5. Run `python test_all_apis.py` to verify setup

---

**Status:** ✅ All 18 API endpoints documented and ready to use!

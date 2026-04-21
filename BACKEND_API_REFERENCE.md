"""
Complete API Endpoints Documentation and Implementation Guide
All endpoints needed for the multilingual voice pipeline
"""

# ===== IMPLEMENTED ENDPOINTS =====

# 1. AUTHENTICATION ENDPOINTS (backend/app/routes/users.py)
# POST /api/users/register
# Payload: { name, phone, age, gender, blood, language, email, emergencyContactPhone, relation }
# Response: { success: bool, user_id, message }

# POST /api/users/login
# Payload: { phone }
# Response: { success: bool, user: { id, name, phone, ... } }

# GET /api/users/{id}
# Response: { id, name, phone, email, ... }

# PUT /api/users/{id}
# Payload: { field: value, ... }
# Response: { success: bool, user: {...} }

# ===== VOICE PIPELINE ENDPOINTS =====

# 2. TRANSLATION ENDPOINT (backend/app/routes/languages.py)
# POST /api/translate
# Payload: { text, sourceLang, targetLang }
# Response: { translated_text, source_lang, target_lang, confidence }
# Example:
# {
#   "text": "నా తలకు నొప్పి ఉంది",
#   "sourceLang": "te",
#   "targetLang": "en"
# }
# Returns: { "translated_text": "I have a headache" }

# 3. LANGUAGE DETECTION ENDPOINT
# POST /api/detect-language
# Payload: { text }
# Response: { detected_lang, language_name, confidence }

# 4. TEXT-TO-SPEECH ENDPOINT
# POST /api/tts
# Payload: { text, lang }
# Response: Audio MP3 file (binary)

# 5. SPEECH-TO-TEXT ENDPOINT
# POST /api/stt
# FormData: { file (audio), lang }
# Response: { text, language, confidence }

# 6. DIAGNOSIS ENDPOINT
# POST /api/diagnose
# Payload: { symptoms }
# Response: { disease, confidence, severity, advice, models_agreement }

# ===== CONSULTATION ENDPOINTS =====

# 7. CREATE CONSULTATION
# POST /api/consultations
# Payload: { user_id, symptoms, diagnosis }
# Response: { success: bool, consultation_id }

# 8. GET USER CONSULTATIONS
# GET /api/consultations/user/{user_id}
# Response: { consultations: [...] }

# 9. GET SINGLE CONSULTATION
# GET /api/consultations/{id}
# Response: { id, user_id, symptoms, diagnosis, ... }

# ===== HOSPITAL/EMERGENCY ENDPOINTS =====

# 10. GET NEARBY HOSPITALS
# GET /api/hospitals/nearby?lat={latitude}&lon={longitude}&radius={km}
# Response: { hospitals: [{ id, name, lat, lon, distance, ... }] }

# 11. EMERGENCY ALERT
# POST /api/emergencies
# Payload: { user_id, location, severity, description }
# Response: { emergency_id, nearest_hospital, alert_sent }

# ===== HEALTH ENDPOINTS =====

# 12. HEALTH CHECK
# GET /api/health
# Response: { status: "OK", version, uptime }

# 13. LANGUAGE SERVICE HEALTH
# GET /api/languages/health
# Response: { status, supported_languages, features }

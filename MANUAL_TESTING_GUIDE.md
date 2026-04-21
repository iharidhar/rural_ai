# RuralCareAI - Manual Testing Guide

## 🚀 Servers Running

### Backend Server
- **URL**: http://localhost:5000
- **Status**: ✅ Running (Port 5000)
- **Database**: MongoDB Connected
- **Debug Mode**: Active

### Frontend Server
- **URL**: http://localhost:3002
- **Status**: ✅ Running (Port 3002)
- **Framework**: Vite + React

---

## 🧪 Manual Testing Steps

### 1. Open Frontend Application
```
Open browser and visit: http://localhost:3002
```

### 2. Register New User
- **Screen**: Landing Page
- **Fill in**:
  - Name: Your Name
  - Phone: Any 10-digit number (e.g., 9876543210)
  - Emergency Contact Phone: Any 10-digit number
  - Emergency Contact Relation: Spouse/Brother/Sister/etc
- **Click**: Register/Login button

### 3. Access Chat Screen
- After successful registration, you'll see the Chat Screen
- View language toggle buttons in top-right corner (ఆ हთಈ EN)

### 4. Test Chat Features
- Type any health-related query in the chat box
- Messages will be stored in database
- Try different symptoms:
  - "I have a fever"
  - "My head is aching"
  - "I feel dizzy"

### 5. Test Language Switching
Click language buttons to switch between:
- **EN**: English
- **ह**: हिंदी (Hindi)
- **த**: தமிழ் (Tamil)
- **ఆ**: తెలుగు (Telugu)

The UI text and messages should change according to selected language

### 6. Test Other Features
- **Hospitals Screen**: View nearby hospitals
- **Map Screen**: Location-based services
- **Profile Screen**: View user information
- **Emergency Screen**: Emergency alert system

---

## 🔌 API Endpoints to Test (Using Postman/Curl)

### User Management
```
POST http://localhost:5000/api/users/register
POST http://localhost:5000/api/users/login
GET http://localhost:5000/api/users/<user_id>
```

### Chat Sessions
```
POST http://localhost:5000/api/chat/sessions
GET http://localhost:5000/api/chat/sessions/<session_id>
POST http://localhost:5000/api/chat/sessions/<session_id>/messages
```

### Language Detection
```
POST http://localhost:5000/api/detect-language
Body: {"text": "Your text here"}
```

### Hospitals
```
GET http://localhost:5000/api/hospitals/emergency
GET http://localhost:5000/api/hospitals/nearby?lat=0&lng=0&radius=10
```

### Health Check
```
GET http://localhost:5000/api/health
```

---

## 📱 Test Data Examples

### User Registration
```json
{
  "name": "Test Patient",
  "phone": "+919876543210",
  "emergencyContactPhone": "+918765432109",
  "emergencyContactRelation": "Spouse",
  "age": 35,
  "gender": "M"
}
```

### Chat Message
```json
{
  "from": "user",
  "text": "I have a fever and headache",
  "timestamp": "2026-04-21T00:32:00Z"
}
```

### Language Detection
```json
{
  "text": "मुझे बुखार है"
}
```

---

## 🐛 Terminal Output to Monitor

### Backend Terminal
- Watch for incoming requests
- Check for error messages
- Monitor database connections

### Frontend Terminal
- Watch for compilation errors
- Check network requests
- Monitor hot reload updates

---

## ✅ What Should Work

✅ User Registration with unique phone numbers  
✅ Chat session creation in multiple languages  
✅ Symptom message input and retrieval  
✅ Language detection for 4+ languages  
✅ Language preference switching  
✅ User profile retrieval  
✅ CORS enabled on all ports  
✅ Hospital lookup  
✅ Emergency alerts (UI ready)  

---

## 📝 Notes

- **Backend runs on**: `localhost:5000`
- **Frontend runs on**: `localhost:3002` (was 3001, but port was in use)
- **Database**: MongoDB (rural_care_ai)
- **Debug mode**: Enabled (auto-reloading on code changes)
- **CORS**: Fully enabled for cross-origin requests

---

## 🎯 To Stop Servers

Press `CTRL+C` in each terminal to stop the servers gracefully.

---

**Ready for Manual Testing!** 🚀

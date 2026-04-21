# Frontend-Backend Integration Guide

## Setup Instructions

### 1. Backend Setup

#### Step 1: Install Dependencies
```bash
cd backend
python -m pip install -r requirements.txt
```

#### Step 2: Configure Environment
```bash
# Copy the example file
cp .env.example .env

# Edit .env and update:
# - MONGODB_URI (your MongoDB connection string)
# - FLASK_PORT if needed
# - CORS_ORIGINS (should include your frontend URL)
```

Example `.env` for local development:
```
FLASK_ENV=development
FLASK_DEBUG=True
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=rural_care_ai
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
CORS_ORIGINS=http://localhost:5173
```

#### Step 3: Initialize Sample Data
```bash
python init_sample_data.py
```

#### Step 4: Run Backend Server
```bash
python app.py
# Server starts on http://localhost:5000
```

### 2. Frontend Integration

Update your API calls in `frontend/src/utils/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';

// Example: Register User
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  return response.json();
}

// Example: Create Consultation
export async function createConsultation(userId, symptoms) {
  const response = await fetch(`${API_BASE_URL}/consultations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: userId,
      symptoms: symptoms,
      // ... other data
    })
  });
  return response.json();
}
```

### 3. API Endpoints for Frontend

#### User Management
```javascript
// Register
POST /api/users/register
{ name, email, phone, age, gender, location, language }

// Get Profile
GET /api/users/{user_id}

// Update Profile
PUT /api/users/{user_id}
{ updated fields }
```

#### Consultations/Diagnosis
```javascript
// Create Consultation
POST /api/consultations
{ user_id, symptoms, diagnosis, confidence, severity, medical_advice }

// Get User's Consultations
GET /api/consultations/user/{user_id}?limit=10&skip=0

// Close Consultation
PUT /api/consultations/{consultation_id}/close
```

#### Emergency
```javascript
// Create Emergency Alert
POST /api/emergencies
{ user_id, location, severity, description, symptoms }

// Get Active Emergencies (for responders)
GET /api/emergencies/active

// Update Status
PUT /api/emergencies/{emergency_id}/status
{ status: "resolved" | "in_progress" | "active" }
```

#### Hospitals
```javascript
// Get Nearby Hospitals
GET /api/hospitals/nearby?lat={latitude}&lng={longitude}&radius=10

// Get Emergency Hospitals
GET /api/hospitals/emergency

// Get Hospital Details
GET /api/hospitals/{hospital_id}
```

### 4. Database Structure

#### Collections in MongoDB

**users**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  phone: String,
  age: Number,
  gender: String,
  location: String,
  language: Number,
  created_at: Date,
  updated_at: Date,
  is_active: Boolean
}
```

**consultations**
```javascript
{
  _id: ObjectId,
  user_id: String,
  symptoms: [String],
  diagnosis: String,
  confidence: Number,
  severity: String,
  medical_advice: Object,
  alternatives: Array,
  status: String,
  created_at: Date
}
```

**emergencies**
```javascript
{
  _id: ObjectId,
  user_id: String,
  location: { latitude, longitude },
  severity: String,
  description: String,
  status: String,
  responders_notified: Array,
  created_at: Date
}
```

**hospitals**
```javascript
{
  _id: ObjectId,
  name: String,
  address: String,
  phone: String,
  location: { latitude, longitude },
  emergency_services: Boolean,
  ambulance_available: Boolean,
  beds_available: Number,
  specialties: [String],
  rating: Number,
  created_at: Date
}
```

### 5. Example Frontend Usage

```javascript
import { useState } from 'react';

export function ChatScreen({ userId }) {
  const [loading, setLoading] = useState(false);

  async function handleDiagnosis(symptoms) {
    setLoading(true);
    try {
      // Call backend API
      const response = await fetch('http://localhost:5000/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          symptoms: symptoms
        })
      });
      
      const data = await response.json();
      console.log('Consultation created:', data.consultation_id);
      
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    // Your component JSX
  );
}
```

### 6. Testing with Postman

1. Import the endpoints into Postman
2. Create a Postman environment with:
   - `base_url`: `http://localhost:5000`
   - `user_id`: A valid MongoDB ObjectId string (you'll get this from register)

3. Test endpoints in this order:
   - Register a user
   - Get user profile
   - Create a consultation
   - Get consultations
   - Get nearby hospitals

### 7. Security

For production:
1. Change all secret keys in `.env`
2. Enable HTTPS
3. Configure proper CORS origins
4. Add authentication/JWT tokens
5. Use environment variables for sensitive data
6. Never commit `.env` file

### 8. Troubleshooting

**CORS Error?**
- Check `CORS_ORIGINS` in `.env` matches frontend URL
- Backend must support `OPTIONS` requests

**MongoDB Connection Error?**
- Ensure MongoDB is running
- Check `MONGODB_URI` is correct
- Verify firewall allows connection

**API Returning 404?**
- Ensure backend is running on port 5000
- Check endpoint paths match exactly
- Verify request method (GET/POST/PUT/DELETE)

### 9. Next Steps

1. ✅ Backend structure ready
2. ✅ MongoDB models created
3. ✅ API endpoints implemented
4. Next: Add JWT authentication
5. Next: Add email notifications
6. Next: Deploy to production

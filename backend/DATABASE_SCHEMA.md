# RuralCare AI Database Schema

## Overview
This document describes the database schema for RuralCare AI, including user profiles and chat session management.

## Collections

### 1. Users Collection (`users`)

Stores comprehensive user profile information and preferences.

#### Schema Structure
```javascript
{
  _id: ObjectId,
  
  // Basic Information
  name: String,                    // User's full name
  phone: String,                   // Primary phone number (unique)
  email: String,                   // Email address (optional)
  
  // Health Profile
  age: Number,                     // Age in years
  gender: String,                  // Gender: 'male', 'female', 'other'
  blood_type: String,              // Blood group: 'A+', 'A-', 'B+', etc.
  height: Number,                  // Height in centimeters
  weight: Number,                  // Weight in kilograms
  allergies: String,               // Known allergies
  chronic_conditions: [String],    // List of chronic conditions
  medications: [String],           // Current medications
  
  // Emergency Contacts
  emergency_contact_phone: String,  // Emergency contact number
  emergency_contact_relation: String, // Relationship with user
  emergency_contact_name: String,  // Emergency contact name
  
  // Preferences
  language: Number,                // Language preference index (0=English, 1=Hindi, 2=Telugu, 3=Tamil)
  preferred_language_code: String, // ISO language code: 'en', 'hi', 'te', 'ta'
  notification_preferences: {
    sms_enabled: Boolean,          // SMS notifications
    email_enabled: Boolean,        // Email notifications
    emergency_alerts: Boolean       // Emergency alert preferences
  },
  
  // Location
  address: String,                 // Street address
  city: String,                    // City
  state: String,                   // State
  pincode: String,                 // Postal code
  
  // Metadata
  created_at: Date,                // Account creation timestamp
  updated_at: Date,                // Last profile update
  last_login: Date,                // Last login timestamp
  is_active: Boolean,              // Account status
  profile_completed: Boolean,      // Profile completion status
  registration_source: String      // Registration source: 'mobile_app', 'web', 'admin'
}
```

#### Indexes
- Unique index on `phone` for fast user lookup
- Compound index on `is_active` and `created_at`
- Index on `name` for search functionality

#### API Endpoints
- `POST /api/users/register` - Create new user
- `POST /api/users/login` - User login (updates last_login)
- `GET /api/users/<user_id>` - Get user by ID
- `PUT /api/users/<user_id>` - Update user profile
- `GET /api/users/<user_id>/stats` - Get user statistics
- `GET /api/users/<user_id>/profile` - Get complete profile with chat summary
- `GET /api/users/search?name=<name>` - Search users by name
- `DELETE /api/users/<user_id>` - Delete user account

---

### 2. Chat Sessions Collection (`chat_sessions`)

Stores chat conversations between users and AI, including medical context.

#### Schema Structure
```javascript
{
  _id: ObjectId,
  
  // Session Information
  user_id: String,                  // Reference to users collection
  session_name: String,             // Descriptive session name
  language: String,                 // Session language: 'en', 'hi', 'te', 'ta'
  status: String,                   // Session status: 'active', 'archived', 'deleted'
  
  // Chat Content
  messages: [{
    id: String,                     // Unique message ID
    from: String,                   // Sender: 'user' or 'ai'
    text: String,                   // Message content
    timestamp: Date,                // Message timestamp
    metadata: Object                // Additional message metadata
  }],
  
  // Medical Context
  symptoms: [String],               // Symptoms discussed
  diagnosis: String,                // AI diagnosis/recommendations
  recommendations: [String],        // Health recommendations
  
  // Metadata
  created_at: Date,                // Session creation timestamp
  updated_at: Date,                // Last message/update timestamp
  metadata: Object                 // Additional session metadata
}
```

#### Indexes
- Index on `user_id` for fast user session retrieval
- Compound index on `user_id` and `status`
- Index on `updated_at` for sorting recent sessions
- Index on `created_at` for session analytics

#### API Endpoints
- `POST /api/chat/sessions` - Create new chat session
- `GET /api/chat/sessions/<session_id>` - Get specific session
- `GET /api/chat/sessions/user/<user_id>` - Get all user sessions
- `POST /api/chat/sessions/<session_id>/messages` - Add message to session
- `PUT /api/chat/sessions/<session_id>` - Update session information
- `DELETE /api/chat/sessions/<session_id>` - Soft delete session
- `GET /api/chat/summary/<user_id>` - Get user chat summary

---

## Data Relationships

### User-Chat Relationship
- **One-to-Many**: One user can have multiple chat sessions
- **Reference**: `chat_sessions.user_id` references `users._id`
- **Cascading**: When user is deleted, chat sessions are soft-deleted

### Data Flow

1. **User Registration**
   ```
   Frontend -> POST /api/users/register -> Users Collection -> Return Complete User Data
   ```

2. **User Login**
   ```
   Frontend -> POST /api/users/login -> Update last_login -> Return User + Chat History
   ```

3. **Chat Session Creation**
   ```
   Frontend -> POST /api/chat/sessions -> Chat Sessions Collection -> Session ID
   ```

4. **Message Exchange**
   ```
   Frontend -> POST /api/chat/sessions/<id>/messages -> Update Session -> Return Confirmation
   ```

## Data Security & Privacy

### Sensitive Data Handling
- Phone numbers are unique identifiers
- Health information is stored as-is (no encryption as per requirements)
- Emergency contacts are stored for safety features

### Data Retention
- User accounts: Soft delete (maintain audit trail)
- Chat sessions: Soft delete (preserve medical history)
- Login timestamps: Maintained for analytics

### Access Control
- User can only access their own data
- Phone number used as primary authentication identifier
- Session-based access for chat history

## Performance Considerations

### Query Optimization
- Phone-based lookups use unique index
- Chat history queries use user_id index
- Recent sessions sorted by updated_at

### Scalability
- Chat sessions can be archived to maintain performance
- User statistics pre-computed for dashboard
- Search functionality uses text indexes

---

## Example Documents

### User Document Example
```javascript
{
  "_id": "64a1b2c3d4e5f6789012345",
  "name": "Raju Kumar",
  "phone": "9876543210",
  "email": "raju@example.com",
  "age": 28,
  "gender": "male",
  "blood_type": "B+",
  "emergency_contact_phone": "9876543211",
  "emergency_contact_relation": "Wife",
  "emergency_contact_name": "Lakshmi",
  "language": 2,
  "preferred_language_code": "te",
  "notification_preferences": {
    "sms_enabled": true,
    "email_enabled": false,
    "emergency_alerts": true
  },
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "last_login": "2024-01-20T14:25:00Z",
  "is_active": true,
  "profile_completed": true,
  "registration_source": "mobile_app"
}
```

### Chat Session Document Example
```javascript
{
  "_id": "64a1b2c3d4e5f6789012346",
  "user_id": "64a1b2c3d4e5f6789012345",
  "session_name": "Fever and Headache Consultation",
  "language": "te",
  "status": "active",
  "messages": [
    {
      "id": "msg_001",
      "from": "user",
      "text": "I have fever and headache from yesterday",
      "timestamp": "2024-01-20T14:30:00Z"
    },
    {
      "id": "msg_002",
      "from": "ai",
      "text": "I understand you're experiencing fever and headache. How high is your fever?",
      "timestamp": "2024-01-20T14:30:15Z"
    }
  ],
  "symptoms": ["fever", "headache"],
  "diagnosis": "Possible viral fever - recommend rest and hydration",
  "recommendations": ["Take paracetamol for fever", "Drink plenty of fluids", "Rest"],
  "created_at": "2024-01-20T14:30:00Z",
  "updated_at": "2024-01-20T14:30:15Z"
}
```

## Migration Strategy

### From Current Schema
1. Update existing user documents with new fields
2. Create chat sessions collection
3. Migrate any existing chat data
4. Update indexes for performance

### Future Enhancements
- Add medical history tracking
- Implement appointment scheduling
- Add prescription management
- Include family member profiles

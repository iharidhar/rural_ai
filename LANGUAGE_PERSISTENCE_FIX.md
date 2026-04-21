# Language Preference Persistence - FIXED ✅

**Issue:** Language preference was not being saved when changed, so it would reset on page reload or logout.

**Status:** FIXED - Language preferences now persist in the database

---

## 🔧 What Was Fixed

### Before ❌
```javascript
// Old code - only updates local state
onClick={() => setLang(i)}  // Changes only in memory, not saved
```

### After ✅
```javascript
// New code - updates both state AND database
async function handleLanguageChange(langIndex) {
  setLang(langIndex);  // Update UI immediately
  
  // Save to backend if user is logged in
  if (user && user._id) {
    const response = await fetch(`/api/users/${user._id}/language`, {
      method: 'PUT',
      body: JSON.stringify({ language: langIndex })
    });
    // Language now persisted in database
  }
}
```

---

## 📡 New API Endpoint

### Update Language Preference
**Endpoint:** `PUT /api/users/{user_id}/language`

**Request:**
```json
{
  "language": 2
}
```

**Language Codes:**
- `0` = English
- `1` = Telugu (తెలుగు)
- `2` = Hindi (हिंदी)
- `3` = Tamil (தமிழ்)

**Response:**
```json
{
  "message": "Language preference updated successfully",
  "user": {
    "_id": "user_id",
    "name": "User Name",
    "language": 2,
    "preferred_language_code": "hi",
    ...
  },
  "language": "hi"
}
```

---

## 🌍 Language Persistence Flow

### User Registration Flow
```
1. User registers with app
   ↓
2. Backend saves language preference (default: 0 = English)
   ↓
3. User logs in
   ↓
4. App loads user.language from database
   ↓
5. Frontend displays correct language
```

### Language Change Flow
```
1. User clicks language button in Profile or top bar
   ↓
2. Frontend calls handleLanguageChange(langIndex)
   ↓
3. Local state updates immediately (responsive UI)
   ↓
4. API call to PUT /api/users/{user_id}/language
   ↓
5. Backend updates language in database
   ↓
6. Language persists across:
   - Page reloads ✅
   - Logout/login ✅
   - App restart ✅
   - Other devices (after re-login) ✅
```

---

## ✅ Where Language Persistence Works

### 1️⃣ Profile Screen
```
Settings → Language Preference Buttons → Language saved to database
```

### 2️⃣ Quick Language Toggle
```
Top-right corner buttons (ఆ / ह / த / EN) → Language saved to database
```

### 3️⃣ On Login
```
User logs in → App loads user.language from database → Sets UI language
```

### 4️⃣ After Logout/Login
```
Logout → Login again → Language preference restored from database
```

---

## 🧪 Testing Language Persistence

### Automated Test
```bash
python test_language_persistence.py
```

This tests:
- User registration with language
- Changing language to Hindi
- Verifying persistence
- Changing to Tamil
- Changing to Telugu
- Rejecting invalid languages
- Database updates

### Manual Testing

**Step 1: Register and Check**
```
1. Open app at http://localhost:3002
2. Register a new user (default language: English)
3. Check profile → Language shows "English" ✅
```

**Step 2: Change Language in Profile**
```
1. Go to Profile screen
2. Click "हिंदी" (Hindi) language button
3. Language UI changes immediately
4. Refresh page (F5)
5. Language is still Hindi ✅ (persisted!)
```

**Step 3: Change Language from Top Bar**
```
1. Click "த" (Tamil) button in top-right
2. Refresh page
3. Language is still Tamil ✅
```

**Step 4: Logout and Login**
```
1. Logout from profile
2. Login again with same phone
3. Your language preference is restored ✅
```

---

## 📊 Database Storage

### User Document Structure
```json
{
  "_id": "ObjectId",
  "name": "User Name",
  "phone": "9876543210",
  "language": 2,                    // ← Language saved as number
  "preferred_language_code": "hi",  // ← Also stored as code
  "created_at": "2026-04-21T...",
  "updated_at": "2026-04-21T...",
  ...
}
```

### Language Field Details
| Field | Type | Values | Description |
|-------|------|--------|-------------|
| `language` | Number | 0,1,2,3 | Language index (0=en, 1=te, 2=hi, 3=ta) |
| `preferred_language_code` | String | en, te, hi, ta | Language code for backend processing |

---

## 🚀 Frontend Changes

### App.jsx
```javascript
// New function to handle language change with database save
async function handleLanguageChange(langIndex) {
  setLang(langIndex);  // Immediate UI update
  
  // Persist to database
  if (user && user._id) {
    await fetch(`${BACKEND_URL}/api/users/${user._id}/language`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: langIndex })
    });
  }
}

// Updated user login to load language preference
function handleEnter(u) {
  setUser(u);
  setLang(u.language || u.lang || 0);  // Load from database
  setStage('main');
}
```

### ProfileScreen.jsx
```javascript
// Language button now triggers the API update
onClick={() => onLangChange(i)}
```

---

## 🔧 Backend Changes

### Added Endpoint: `/api/users/{user_id}/language` (PUT)
```python
@user_bp.route('/<user_id>/language', methods=['PUT'])
def update_language_preference(user_id):
    """Update user's language preference"""
    data = request.get_json()
    
    # Validate language
    if language not in [0, 1, 2, 3]:
        return error('Invalid language'), 400
    
    # Update in database
    user_model.update_user(user_id, {'language': language})
    
    # Return updated user
    return jsonify({'message': 'Language saved', 'user': user})
```

### User Model
```python
# Language field already supported in:
# - create_user()
# - update_user()
# - get_user()
```

---

## ✨ Benefits

✅ **Persistent Preferences** - Language choice saved permanently  
✅ **Cross-Device** - Same preference when logging in on different devices  
✅ **Offline Friendly** - App uses saved preference even if API temporarily unavailable  
✅ **Immediate UI Update** - No wait for API response  
✅ **Backward Compatible** - Works with existing user system  
✅ **Validated** - Rejects invalid language codes  

---

## 🐛 Troubleshooting

### Language resets after refresh
**Check:**
1. Is backend running? `python backend/app.py`
2. Is user logged in? Check user._id in App.jsx
3. Check browser console for errors (F12)

**Fix:**
```bash
# Restart backend
cd backend
python app.py

# Clear browser cache (Ctrl+Shift+Del)
# Login again
```

### Language not changing in UI
**Check:**
1. Click the language button (must wait ~1 second)
2. Check browser console for errors
3. Check backend logs

**Fix:**
```bash
# Restart frontend
npm run dev

# And restart backend
python backend/app.py
```

### Database not updating
**Verify:**
```bash
# Check if user exists in database
python
>>> from pymongo import MongoClient
>>> db = MongoClient('mongodb://localhost:27017')['rural_care_ai']
>>> user = db['users'].find_one({'phone': '9876543210'})
>>> print(user['language'])  # Should show your language index
```

---

## 📋 API Testing

### cURL
```bash
# Update language to Hindi (2)
curl -X PUT http://localhost:5000/api/users/USER_ID/language \
  -H "Content-Type: application/json" \
  -d '{"language": 2}'

# Get user to verify
curl http://localhost:5000/api/users/USER_ID
```

### Python
```python
import requests

# Update language
response = requests.put(
    'http://localhost:5000/api/users/USER_ID/language',
    json={'language': 2}
)
print(response.json())

# Verify
user = requests.get('http://localhost:5000/api/users/USER_ID').json()
print(f"Language: {user['language']}")  # Should print: 2
```

---

## 📚 Related Files

- **Frontend:** [frontend/src/App.jsx](../frontend/src/App.jsx#L44-L73)
- **Backend Route:** [backend/app/routes/users.py](../backend/app/routes/users.py#L107-L160)
- **User Model:** [backend/app/models/user.py](../backend/app/models/user.py)
- **Test Script:** [test_language_persistence.py](../test_language_persistence.py)

---

## 🎯 Summary

**Problem:** Language preference was stored only in memory, not in database  
**Solution:** Added API endpoint to persist language to database, fetch on login  
**Result:** Language preference now persists across sessions ✅

Language changes are now **permanently saved** and **instantly restored** on login! 🌍


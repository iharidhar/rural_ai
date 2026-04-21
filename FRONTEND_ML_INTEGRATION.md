# Frontend-Backend ML Integration Guide

## 🎯 Complete Data Flow

```
User Input (Chat) 
    ↓
ChatScreen.jsx calls callAI(symptoms)
    ↓
frontend/src/utils/api.js::callAI()
    ↓
POST /api/diagnose with symptoms
    ↓
backend/app/routes/languages.py::diagnose_symptoms()
    ↓
backend/app/utils/ml_connector.py::predict_disease()
    ↓
Load trained ML models (SVM, XGBoost, Random Forest)
    ↓
Preprocess symptoms → Feature vector
    ↓
Run prediction on all 3 models
    ↓
Decode predictions using label encoder
    ↓
Generate health advice
    ↓
Return formatted response to frontend
    ↓
ChatScreen displays diagnosis and advice
```

---

## 📊 Architecture Overview

### Frontend Layer (`frontend/src/utils/api.js`)

**Function:** `callAI(symptoms)`
```javascript
// Sends user symptoms to backend ML API
export async function callAI(symptoms) {
  const response = await fetch(`${API_BASE}/diagnose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symptoms })
  });
  
  const data = await response.json();
  return formatResponse(data);
}
```

**Usage in ChatScreen:**
```javascript
async function send(text = input) {
  const result = await callAI(text);  // Call AI with symptoms
  setResult(result);                  // Display results
  if (result.isEmergency) onEmergency();
}
```

### Backend API Layer (`backend/app/routes/languages.py`)

**Endpoint:** `POST /api/diagnose`
```python
@lang_bp.route('/diagnose', methods=['POST'])
def diagnose_symptoms():
    data = request.get_json()
    symptoms = data.get('symptoms', '')
    
    # Call ML pipeline
    result = predict_disease(symptoms)
    
    return jsonify(result), 200
```

### ML Pipeline Layer (`backend/app/utils/ml_connector.py`)

**Function:** `predict_disease(symptoms_text)`

Steps:
1. **Preprocess** symptoms text → feature vector
2. **Predict** using 3 models:
   - SVM: 95.31% accuracy (primary)
   - XGBoost: 95.05% accuracy
   - Random Forest: 90.67% accuracy
3. **Aggregate** predictions and find consensus
4. **Generate** health advice
5. **Format** response

---

## 🔄 Request/Response Format

### Frontend Sends
```javascript
{
  "symptoms": "I have high fever, body ache, and severe cough"
}
```

### Backend Responds
```json
{
  "disease": "Viral Influenza",
  "confidence": 95.31,
  "severity": "high_confidence",
  "advice": "Rest completely, drink 3-4 liters of fluids daily...",
  "models_agreement": ["svm", "xgboost"],
  "all_predictions": {
    "svm": "Viral Influenza",
    "xgboost": "Viral Influenza",
    "random_forest": "Common Cold"
  },
  "all_confidences": {
    "svm": 95.31,
    "xgboost": 94.8,
    "random_forest": 88.5
  }
}
```

### Frontend Transforms to
```javascript
{
  disease: "Viral Influenza",
  confidence: 95.31,
  severity: "high_confidence",
  isEmergency: false,
  advice: "Rest completely...",
  explanation: [],
  alternatives: [...],
  medicalAdvice: {...},
  modelAgreement: ["svm", "xgboost"],
  allPredictions: {...}
}
```

---

## ✅ Integration Checklist

- [x] Frontend ChatScreen imports `callAI` from api.js
- [x] `callAI()` function connects to `/api/diagnose` endpoint
- [x] Backend `/api/diagnose` routes to ML connector
- [x] ML models loaded and trained (SVM 95.31%, XGBoost 95.05%, RF 90.67%)
- [x] Label encoder for disease name decoding
- [x] Health advice generation system
- [x] Emergency detection and handling
- [x] Fallback to local diagnosis if backend unavailable

---

## 🚀 Testing the Integration

### 1. Start Backend
```bash
cd backend
python app.py
```
Expected output:
```
✅ All ML models loaded successfully
 * Running on http://localhost:5000
```

### 2. Test Diagnose Endpoint
```bash
curl -X POST http://localhost:5000/api/diagnose \
  -H "Content-Type: application/json" \
  -d '{"symptoms":"high fever and persistent cough"}'
```

Expected response:
```json
{
  "disease": "Viral Influenza",
  "confidence": 95.31,
  "severity": "high_confidence",
  ...
}
```

### 3. Start Frontend
```bash
cd frontend
npm run dev
```

### 4. Test in UI
1. Open http://localhost:3001
2. Go to Chat screen
3. Type or say symptoms
4. Should see ML diagnosis results

---

## 🔧 Integration Points

### File: `frontend/src/components/ChatScreen.jsx`
- Calls `callAI()` function when user sends message
- Displays diagnosis results in chat bubbles
- Triggers emergency alert if isEmergency=true

### File: `frontend/src/utils/api.js`
- **Line 93:** `callAI()` function - Frontend entry point
- **Line 93-129:** Makes POST request to backend
- **Line 130:** `getDiagnosis()` fallback for offline mode

### File: `backend/app/routes/languages.py`
- **Line 269:** `/diagnose` endpoint handler
- **Line 280:** Calls `predict_disease()` from ML connector

### File: `backend/app/utils/ml_connector.py`
- **Line 97:** `predict_disease()` - Main ML function
- **Line 98-105:** Load models on first call
- **Line 111-153:** Aggregate 3 model predictions
- **Line 155-203:** `generate_health_advice()` - Disease-specific advice

---

## 📈 Model Performance

| Model | Accuracy | Used For |
|-------|----------|----------|
| SVM | 95.31% | ✅ Primary prediction |
| XGBoost | 95.05% | Consensus building |
| Random Forest | 90.67% | Consensus building |

**Consensus Strategy:**
- If SVM and XGBoost agree → High confidence
- If 2+ models agree → Moderate confidence
- If models disagree → Low confidence + alternatives shown

---

## 🏥 Supported Diseases

The ML models are trained on:
- Fever
- Cough
- Headache
- Viral Influenza
- Common Cold
- Migraine
- Tension Headache
- Bronchitis
- Asthma
- Diabetes
- + Many more trained in the dataset

---

## 🚨 Emergency Detection

Automatically triggers emergency alert for:
- Chest pain
- Heart attack symptoms
- Unconsciousness
- Seizures
- Stroke symptoms
- Breathing difficulty
- Severe bleeding
- Critical conditions

---

## 🐛 Troubleshooting

### Error: "ML models not loaded"
```
Solution: Check that files exist in ml/models/
- xgboost_model.pkl
- svm_model.pkl
- random_forest_model.pkl
- label_encoder.pkl
```

### Error: "Diagnosis failed"
```
Solution: 
1. Ensure backend is running on port 5000
2. Check MongoDB connection
3. Verify all dependencies installed
4. Check console logs for detailed errors
```

### Frontend shows "Unable to diagnose"
```
Solution:
1. Verify backend URL in frontend .env
2. Check CORS is enabled in Flask
3. Open browser console for network errors
4. Verify symptom text is at least 5 characters
```

### Models disagree on diagnosis
```
This is normal! Frontend shows:
- Primary diagnosis from SVM (most accurate)
- Alternative diseases from other models
- Which models agreed in modelAgreement array
```

---

## 📝 Example Conversation Flow

```
User: "నా తలకు నొప్పి ఉంది" (I have headache in Telugu)

Frontend:
1. Detect language (optional)
2. Translate to English if needed
3. Call callAI("I have headache")

Backend:
1. Receive symptoms
2. Load ML models
3. Preprocess text
4. Predict with SVM, XGBoost, RF
5. Get: Migraine (SVM 92%), Tension Headache (RF 88%)
6. Generate: "Rest in dark room, take paracetamol, stay hydrated"
7. Return formatted response

Frontend:
1. Display: "Migraine/Tension Headache"
2. Show: 92% confidence
3. Display: Health advice
4. Show: Which models agreed
5. Display: Alternatives
```

---

## 🎓 Key Integration Points Summary

1. **User Input** → ChatScreen.jsx captures symptoms
2. **API Call** → Calls `callAI(symptoms)` from api.js
3. **HTTP Request** → POST to `http://localhost:5000/api/diagnose`
4. **Backend Processing** → languages.py routes to ml_connector.py
5. **ML Prediction** → 3 models predict disease
6. **Response Formatting** → Add health advice and confidence
7. **Frontend Display** → ChatScreen shows diagnosis result
8. **Emergency Handling** → Triggers alert if needed

---

## ✨ Next Steps

1. ✅ **Currently Working:** Basic integration complete
2. ⏳ **Next:** Add voice pipeline integration
3. ⏳ **Next:** Add consultation history saving
4. ⏳ **Next:** Add specialist doctor recommendations
5. ⏳ **Next:** Deploy to production

---

## 📞 Support

If integration isn't working:
1. Check that backend is running: `http://localhost:5000/api/health`
2. Test ML models directly: `python ml/predict.py`
3. Check browser console for network errors
4. Verify backend logs for processing errors
5. Ensure all files in `ml/models/` directory exist

---

**Status:** ✅ **FULLY INTEGRATED**

The frontend chat input is now connected to the ML results and working!

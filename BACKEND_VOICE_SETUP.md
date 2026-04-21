# Backend Voice Pipeline Setup & Testing

## 📋 Quick Overview

The backend now has 5 new API endpoints for multilingual voice processing:

| Endpoint | Purpose | Input | Output |
|----------|---------|-------|--------|
| `/api/translate` | Translate text between languages | text, sourceLang, targetLang | translated_text |
| `/api/detect-language` | Detect language of text | text | detected_lang, confidence |
| `/api/tts` | Text-to-speech conversion | text, lang | MP3 audio file |
| `/api/stt` | Speech-to-text conversion | audio file | text, language |
| `/api/diagnose` | Diagnose disease from symptoms | symptoms | disease, confidence, advice |

---

## 🚀 Step 1: Install Backend Dependencies

```bash
cd backend

# Option 1: Install all at once
pip install -r requirements.txt

# Option 2: Install dependencies separately (with error handling)
pip install Flask==2.3.3
pip install Flask-CORS==4.0.0
pip install pymongo==4.5.0
pip install cryptography==41.0.7

# Install ML & Language Processing (these are large)
pip install transformers==4.34.1
pip install torch==2.1.2
pip install gtts==2.4.0
pip install langdetect==1.0.9
pip install openai-whisper==20231214
pip install librosa==0.10.0
```

**Installation Time:** 
- Basic deps: ~2-3 minutes
- Full stack: ~10-15 minutes (first time, models are large)

**Disk Space Required:**
- pip packages: ~2-3 GB
- Models cache: ~1-2 GB (downloaded on first use)
- Total: ~4-5 GB

---

## 🔧 Step 2: Download ML Models (Optional but Recommended)

Models are auto-downloaded on first request, but you can pre-download for faster startup:

```bash
# Download Whisper model (250MB) - for speech recognition
python -c "import whisper; whisper.load_model('base')"

# Download MarianMT models for translation (200-300MB each)
python -c "
from transformers import MarianMTModel, MarianTokenizer

# English to Telugu
try:
    MarianMTModel.from_pretrained('Helsinki-NLP/opus-mt-en-te')
    MarianTokenizer.from_pretrained('Helsinki-NLP/opus-mt-en-te')
    print('✅ Downloaded English→Telugu model')
except:
    print('⚠️  Could not download English→Telugu model')

# Telugu to English  
try:
    MarianMTModel.from_pretrained('Helsinki-NLP/opus-mt-te-en')
    MarianTokenizer.from_pretrained('Helsinki-NLP/opus-mt-te-en')
    print('✅ Downloaded Telugu→English model')
except:
    print('⚠️  Could not download Telugu→English model')

# Similar for Hindi and Tamil
"
```

---

## 🏃 Step 3: Start Backend Server

```bash
# Navigate to backend directory
cd backend

# Start Flask server
python app.py
```

**Expected Output:**
```
✅ All ML models loaded successfully
 * Running on http://0.0.0.0:5000
Connected to MongoDB: rural_care_ai
Flask app created successfully
```

**If you see errors about MongoDB:**
- Make sure MongoDB is running: `mongod` or `mongod --dbpath <path>`
- Or update MongoDB URL in `config/config.py`

---

## 🧪 Step 4: Test Each Endpoint

### Test 1: Check Backend is Running

```bash
curl http://localhost:5000/api/health
```

**Response:**
```json
{
  "status": "API is running",
  "version": "1.0.0"
}
```

### Test 2: Language Detection

```bash
curl -X POST http://localhost:5000/api/detect-language \
  -H "Content-Type: application/json" \
  -d '{"text": "నా తలకు నొప్పి ఉంది"}'
```

**Response:**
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

### Test 3: Translation English → Telugu

```bash
curl -X POST http://localhost:5000/api/translate \
  -H "Content-Type: application/json" \
  -d '{
    "text": "I have a headache",
    "sourceLang": "en",
    "targetLang": "te"
  }'
```

**Response:**
```json
{
  "translated_text": "నాకు తలకు నొప్పి ఉంది",
  "source_lang": "en",
  "target_lang": "te",
  "confidence": 0.95
}
```

### Test 4: Translation Telugu → English

```bash
curl -X POST http://localhost:5000/api/translate \
  -H "Content-Type: application/json" \
  -d '{
    "text": "నా తలకు నొప్పి ఉంది",
    "sourceLang": "te",
    "targetLang": "en"
  }'
```

**Response:**
```json
{
  "translated_text": "I have a headache",
  "source_lang": "te",
  "target_lang": "en",
  "confidence": 0.95
}
```

### Test 5: Text-to-Speech

```bash
# Generate speech audio
curl -X POST http://localhost:5000/api/tts \
  -H "Content-Type: application/json" \
  -d '{
    "text": "మీకు జ్వరం ఉంది",
    "lang": "te"
  }' \
  --output speech.mp3

# Play the audio
# On Linux: mpg123 speech.mp3
# On Mac: afplay speech.mp3
# On Windows: start speech.mp3
```

### Test 6: Diagnosis

```bash
curl -X POST http://localhost:5000/api/diagnose \
  -H "Content-Type: application/json" \
  -d '{
    "symptoms": "I have high fever, body ache, and cough for 2 days"
  }'
```

**Response:**
```json
{
  "disease": "Viral Influenza",
  "confidence": 87.5,
  "severity": "moderate_confidence",
  "advice": "Rest completely, drink 3-4 liters of fluids daily...",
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

## 🐍 Test with Python Script

Create `test_voice_api.py`:

```python
import requests
import json

BASE_URL = 'http://localhost:5000'

def test_translation():
    """Test translation endpoint"""
    print("\n📝 Testing Translation...")
    
    response = requests.post(f'{BASE_URL}/api/translate', json={
        'text': 'నా తలకు నొప్పి ఉంది',
        'sourceLang': 'te',
        'targetLang': 'en'
    })
    
    print(f"Status: {response.status_code}")
    print(f"Result: {response.json()}")

def test_diagnosis():
    """Test diagnosis endpoint"""
    print("\n🏥 Testing Diagnosis...")
    
    response = requests.post(f'{BASE_URL}/api/diagnose', json={
        'symptoms': 'High fever with cough and body ache'
    })
    
    print(f"Status: {response.status_code}")
    print(json.dumps(response.json(), indent=2))

def test_language_detection():
    """Test language detection"""
    print("\n🌍 Testing Language Detection...")
    
    response = requests.post(f'{BASE_URL}/api/detect-language', json={
        'text': 'నా తలకు నొప్పి ఉంది'
    })
    
    print(f"Status: {response.status_code}")
    print(f"Result: {response.json()}")

def test_tts():
    """Test text-to-speech"""
    print("\n🔊 Testing Text-to-Speech...")
    
    response = requests.post(f'{BASE_URL}/api/tts', json={
        'text': 'మీకు జ్వరం ఉంది',
        'lang': 'te'
    })
    
    print(f"Status: {response.status_code}")
    print(f"Content-Type: {response.headers.get('Content-Type')}")
    
    # Save audio
    if response.status_code == 200:
        with open('speech.mp3', 'wb') as f:
            f.write(response.content)
        print("✅ Audio saved as speech.mp3")

if __name__ == '__main__':
    print("🧪 Voice Pipeline API Tests")
    print("=" * 50)
    
    try:
        test_language_detection()
        test_translation()
        test_diagnosis()
        test_tts()
        
        print("\n" + "=" * 50)
        print("✅ All tests completed!")
    except Exception as e:
        print(f"❌ Error: {e}")
```

**Run tests:**
```bash
python test_voice_api.py
```

---

## 📱 Test with Frontend

### Update VoiceProcessor API URL

In `frontend/src/components/VoiceProcessor.jsx`, verify the API URL:

```javascript
const API_BASE_URL = 'http://localhost:5000';  // or your backend URL
```

### Test with Real Frontend

1. Start backend:
```bash
cd backend
python app.py
```

2. Start frontend in another terminal:
```bash
cd frontend
npm run dev
```

3. Open browser: http://localhost:5173
4. Navigate to Chat Screen
5. Click the microphone icon
6. Speak in your language (Telugu/Hindi/Tamil)
7. Observe the pipeline:
   - Voice input captured
   - Translated to English
   - ML model analyzes
   - Translated back to native language
   - Played back as speech

---

## 🔍 Monitoring & Debugging

### View Backend Logs

```bash
# Show logs in real-time
tail -f backend.log

# Or run with logging
python -u app.py 2>&1 | tee backend.log
```

### Check Language Service Status

```bash
curl http://localhost:5000/api/languages/health
```

**Response:**
```json
{
  "status": "Language service running",
  "supported_languages": ["English", "Telugu", "Hindi", "Tamil"],
  "features": ["translation", "tts", "stt", "language_detection"]
}
```

### Monitor Model Loading

```bash
# Check if models are in cache
ls ~/.cache/huggingface/hub/
```

### Performance Metrics

**First request (models loading):** 10-30 seconds
**Subsequent requests:** 1-5 seconds

---

## ⚙️ Configuration

### Change Whisper Model Size

For faster processing on rural networks (larger.py in languages.py):

```python
# Tiny: 39MB, faster, lower accuracy
model = whisper.load_model("tiny")

# Base: 140MB, balanced (default)
model = whisper.load_model("base")

# Small: 244MB, more accurate
model = whisper.load_model("small")
```

### Change TTS Speed

In languages.py, TTS endpoint:

```python
tts = gTTS(text=text, lang=tts_lang, slow=True)  # Slower, clearer
# or
tts = gTTS(text=text, lang=tts_lang, slow=False)  # Faster
```

### MongoDB Configuration

Update in `backend/config/config.py`:

```python
MONGODB_URI = 'mongodb://localhost:27017/rural_care_ai'
```

---

## 🛠️ Troubleshooting

### Issue: "Model not found" error

**Solution:**
```bash
# Check if models are downloaded
python -c "
import whisper
model = whisper.load_model('base')
print('✅ Whisper loaded')
"

# Pre-download if needed
python -c "import whisper; whisper.load_model('base')"
```

### Issue: "Translation failed"

**Solution:**
```bash
# Check if MarianMT model is available
python -c "
from transformers import MarianMTModel, MarianTokenizer
model = MarianMTModel.from_pretrained('Helsinki-NLP/opus-mt-en-te')
tokenizer = MarianTokenizer.from_pretrained('Helsinki-NLP/opus-mt-en-te')
print('✅ MarianMT loaded')
"
```

### Issue: Out of memory errors

**Solution:**
```bash
# Use smaller models
# In languages.py:
model = whisper.load_model("tiny")  # Instead of "base"

# Or reduce batch size:
tokens = tokenizer([text], return_tensors='pt', padding=True)
# Not multiple texts
```

### Issue: TTS not producing audio

**Solution:**
```bash
# Check if gTTS can connect to internet
python -c "
from gtts import gTTS
tts = gTTS(text='test', lang='en')
print('✅ gTTS working')
"

# If offline, use Hugging Face TTS instead
```

---

## 📊 API Response Examples

### Full Diagnosis Example

**Request:**
```bash
curl -X POST http://localhost:5000/api/diagnose \
  -H "Content-Type: application/json" \
  -d '{"symptoms": "I have persistent cough, fever, and shortness of breath for 3 days"}'
```

**Response:**
```json
{
  "disease": "Bronchitis",
  "confidence": 89.5,
  "severity": "moderate_confidence",
  "advice": "Rest completely, drink fluids, avoid smoke/pollution. Cough usually improves in 2-3 weeks. Consult doctor if worsening.",
  "models_agreement": ["svm", "xgboost"],
  "all_predictions": {
    "svm": "Bronchitis",
    "xgboost": "Bronchitis",
    "random_forest": "Viral Influenza"
  },
  "all_confidences": {
    "svm": 89.5,
    "xgboost": 87.2,
    "random_forest": 81.3
  }
}
```

### Full Translation Example

**Request:**
```bash
curl -X POST http://localhost:5000/api/translate \
  -H "Content-Type: application/json" \
  -d '{
    "text": "నాకు 2 రోజుల నుండి జ్వరం, దగ్గ, మరియు శరీర నొప్పి ఉంది",
    "sourceLang": "te",
    "targetLang": "en"
  }'
```

**Response:**
```json
{
  "translated_text": "I have had fever, cough, and body pain for 2 days",
  "source_lang": "te",
  "target_lang": "en",
  "confidence": 0.94
}
```

---

## ✅ Deployment Checklist

- [ ] Python 3.8+ installed
- [ ] All pip packages installed (`pip install -r requirements.txt`)
- [ ] Whisper model downloaded
- [ ] MarianMT models available
- [ ] MongoDB running (or configured)
- [ ] Backend starts without errors
- [ ] All 5 endpoints respond correctly
- [ ] Frontend can reach backend (http://localhost:5000)
- [ ] Voice recording works on frontend
- [ ] Translation produces correct results
- [ ] Diagnosis returns realistic predictions
- [ ] Text-to-speech audio plays

---

## 🚀 Next Steps

1. ✅ Backend setup complete
2. ✅ API endpoints ready
3. ⏳ Test with frontend
4. ⏳ Integrate into ChatScreen
5. ⏳ Deploy to production

**All systems ready!** 🎉

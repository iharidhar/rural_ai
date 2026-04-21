# Quick Integration Guide - Voice Pipeline

## 🚀 How to Add Voice Input to ChatScreen

### Step 1: Update ChatScreen to include Voice Toggle

```jsx
// In ChatScreen.jsx, add voice import
import { VoiceProcessor } from './VoiceProcessor';
import { Mic, MessageCircle } from 'lucide-react';

// Add state for voice mode
const [useVoice, setUseVoice] = useState(false);

// Then update the return statement to show either voice or text input
```

### Step 2: Complete Updated ChatScreen Structure

```jsx
export function ChatScreen({ lang, onEmergency }) {
  const [useVoice, setUseVoice] = useState(false);
  const [messages, setMessages] = useState([...]);
  const [input, setInput] = useState('');
  
  // Voice handler
  const handleVoiceInput = (result) => {
    // result contains: nativeInput, englishInput, diagnosis, nativeOutput
    const newMessage = {
      id: Date.now(),
      from: 'ai',
      text: result.nativeOutput,
      diagnosis: result.diagnosis
    };
    setMessages(m => [...m, newMessage]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 65px)' }}>
      
      {/* Existing header */}
      <div style={{...headerStyle}}>
        <div>AI SYMPTOM CHECKER</div>
        
        {/* Toggle Button - Add this */}
        <button
          onClick={() => setUseVoice(!useVoice)}
          style={{
            background: useVoice ? COLORS.ind2 : 'rgba(255,255,255,.15)',
            border: 'none',
            color: 'white',
            padding: '8px 12px',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          {useVoice ? (
            <><Mic size={16} /> Voice Input</>
          ) : (
            <><MessageCircle size={16} /> Text Input</>
          )}
        </button>
      </div>

      {/* Show voice processor or text interface */}
      {useVoice ? (
        <div style={{ padding: '16px', flex: 1 }}>
          <VoiceProcessor 
            langIdx={lang} 
            onDiagnosis={handleVoiceInput}
          />
        </div>
      ) : (
        // Existing text interface
        <>
          <div style={{...existingMessageInterface}}>
            {/* Messages */}
          </div>
          <div style={{...existingInputInterface}}>
            {/* Text input */}
          </div>
        </>
      )}
    </div>
  );
}
```

---

## 🔧 Backend Setup

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Start Backend Server

```bash
python app.py
```

**Server logs should show:**
```
 * Running on http://0.0.0.0:5000
Connected to MongoDB: rural_care_ai
Flask app created successfully
```

### Step 3: Test Endpoints

**Test translation:**
```bash
curl -X POST http://localhost:5000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "నా తలకు నొప్పి ఉంది", "sourceLang": "te", "targetLang": "en"}'
```

**Test TTS:**
```bash
curl -X POST http://localhost:5000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "మీకు జ్వరం ఉంది", "lang": "te"}' \
  --output test.mp3
```

---

## 📱 Frontend Setup

### Step 1: Update Constants

In `frontend/src/constants/index.js`, the LANGUAGES array is already set up:

```javascript
export const LANGUAGES = [
  { name: 'English', native: 'English', code: 'en' },
  { name: 'Telugu', native: 'తెలుగు', code: 'te' },
  { name: 'Hindi', native: 'हिंदी', code: 'hi' },
  { name: 'Tamil', native: 'தமிழ்', code: 'ta' },
];
```

### Step 2: Use VoiceProcessor in Any Component

```jsx
import { VoiceProcessor } from './components/VoiceProcessor';

function MyComponent() {
  return (
    <VoiceProcessor 
      langIdx={1}  // Telugu
      onDiagnosis={(result) => {
        console.log('Input:', result.nativeInput);
        console.log('English:', result.englishInput);
        console.log('Diagnosis:', result.diagnosis);
        console.log('Output:', result.nativeOutput);
      }}
    />
  );
}
```

---

## 🎤 Testing Voice Pipeline

### Scenario 1: Telugu User with Headache

**User says (in Telugu):** నా తలకు నొప్పి ఉంది

1. VoiceProcessor captures: "నా తలకు నొప్పి ఉంది"
2. Backend translates: "I have a headache"
3. ML model analyzes: "Tension Headache" (87% confidence)
4. Backend translates diagnosis back to Telugu
5. User hears diagnosis in Telugu voice

**Expected Output:**
```
Input: నా తలకు నొప్పి ఉంది
English: I have a headache
Diagnosis: Migraine/Tension Headache
Output: చీకటి గదిలో విశ్రాంతి తీసుకోండి...
```

### Scenario 2: Hindi User with Fever

**User says (in Hindi):** मुझे बुखार है

**Expected Output:**
```
Input: मुझे बुखार है
English: I have fever
Diagnosis: Viral Influenza
Output: आराम करें, तरल पदार्थ लें...
```

---

## ⚡ Performance Optimization

### For Rural Areas (Slow Internet)

**1. Use Tiny Whisper Model**
```python
# In languages.py - modify STT endpoint
model = whisper.load_model("tiny")  # 39MB instead of 140MB
```

**2. Enable Model Caching**
```python
# Models are cached automatically, but you can pre-load:
import os
os.environ['HF_HUB_OFFLINE'] = '0'  # Allow download first time
os.environ['TRANSFORMERS_CACHE'] = '/custom/path'  # Cache location
```

**3. Reduce Translation Batch Size**
```python
# Process one message at a time
tokens = tokenizer([text], return_tensors='pt', padding=True)
# Instead of batch processing multiple
```

### For Better Quality

**Use Base Whisper Model (slower, more accurate)**
```python
model = whisper.load_model("base")  # Better accuracy
```

---

## 🐛 Troubleshooting

### Issue 1: "Translation model not available"

**Solution:**
```bash
# Pre-download models
python -c "from transformers import MarianMTModel, MarianTokenizer; 
MarianMTModel.from_pretrained('Helsinki-NLP/opus-mt-en-te')"
```

### Issue 2: Speech Recognition not working

**Solutions:**
- Ensure browser has microphone permission
- Check browser console for errors
- Try Chrome/Edge/Firefox (not Safari)
- Test with `http://` (not `https://` for local development)

### Issue 3: No audio output

**Solutions:**
- Check browser volume
- Test with speaker output enabled
- Try different language code: "te-IN" vs "te"
- Fallback to backend gTTS

### Issue 4: Backend crashes on first request

**Solution:**
```bash
# Pre-load models before running server
python -c "import whisper; whisper.load_model('base')"
python -c "from transformers import MarianMTModel; MarianMTModel.from_pretrained('Helsinki-NLP/opus-mt-en-te')"
# Then run server
python app.py
```

---

## 📊 API Response Examples

### Successful Translation
```json
{
  "translated_text": "I have a headache",
  "source_lang": "te",
  "target_lang": "en",
  "confidence": 0.95
}
```

### Language Detection
```json
{
  "detected_lang": "te",
  "language_name": "Telugu",
  "confidence": 0.98,
  "all_probabilities": {
    "te": 0.985,
    "hi": 0.010,
    "en": 0.005
  }
}
```

### Diagnosis Result
```json
{
  "disease": "Viral Influenza",
  "confidence": 87,
  "severity": "moderate",
  "advice": "Rest, drink 3-4 liters of fluids...",
  "medications": ["Paracetamol 500mg"],
  "checkup": "If symptoms persist after 3 days"
}
```

---

## 🚀 Deployment Checklist

- [ ] Install all backend dependencies: `pip install -r requirements.txt`
- [ ] Download Whisper model: `python -c "import whisper; whisper.load_model('base')"`
- [ ] Test translation endpoint
- [ ] Test TTS endpoint
- [ ] Test STT endpoint
- [ ] Verify language detection
- [ ] Test complete voice pipeline end-to-end
- [ ] Check frontend can reach backend API
- [ ] Enable HTTPS for production
- [ ] Set up rate limiting for API
- [ ] Monitor resource usage
- [ ] Set up logging for errors
- [ ] Test on mobile devices
- [ ] Test with different languages

---

## 📞 Support

For issues or questions:

1. **Check logs:**
   ```bash
   # Backend logs show errors
   python app.py 2>&1 | tee app.log
   
   # Browser console shows frontend errors
   F12 → Console tab
   ```

2. **Test individual endpoints:**
   ```bash
   # Test translation
   curl -X POST http://localhost:5000/api/translate \
     -H "Content-Type: application/json" \
     -d '{"text": "test", "sourceLang": "en", "targetLang": "en"}'
   ```

3. **Check model downloads:**
   ```bash
   # Models cache location
   ~/.cache/huggingface/hub/
   ```

---

**Status**: Ready to integrate! 🚀

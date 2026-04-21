# Multilingual AI Prediction Test Cases

**Last Updated:** April 21, 2026  
**Status:** Multilingual Support Testing  
**Supported Languages:** English, Hindi, Tamil, Telugu

---

## 🌍 English Test Cases

### ✅ Test Case 1.1: Flu Infection (English)
**Input:** "I have fever, cough and body pain"  
**Language:** English

**Expected Output:**
```json
{
  "disease": "Viral Influenza (Flu Infection)",
  "confidence": 92,
  "severity": "moderate",
  "isEmergency": false,
  "language": "en",
  "advice": "Rest completely. Drink 3-4 liters of fluids daily. Take paracetamol 500mg for fever every 6 hours. Use cough syrup. Visit doctor if no improvement in 3 days.",
  "detected_symptoms": ["fever", "cough", "body_ache"]
}
```

---

### ✅ Test Case 1.2: Pharyngitis (English)
**Input:** "My throat is sore and I have fever"  
**Language:** English

**Expected Disease:** Pharyngitis/Throat Infection (85%)

---

### ✅ Test Case 1.3: Gastroenteritis (English)
**Input:** "I have loose motions, nausea and fever"  
**Language:** English

**Expected Disease:** Gastroenteritis (87%)

---

## 🇮🇳 Hindi Test Cases

### ✅ Test Case 2.1: Flu Infection (Hindi)
**Input:** "मुझे बुखार, खांसी और शरीर दर्द है"  
**Language:** Hindi  
**Translation:** "I have fever, cough and body pain"

**Expected Output:**
```json
{
  "disease": "वायरल इनफ्लूएंजा (फ्लू संक्रमण)",
  "confidence": 92,
  "severity": "moderate",
  "isEmergency": false,
  "language": "hi",
  "advice": "पूरी तरह आराम करें। दिन में 3-4 लीटर तरल पदार्थ पिएं। बुखार के लिए हर 6 घंटे में पैरासेटामोल 500mg लें। खांसी की दवा का उपयोग करें। 3 दिन में सुधार नहीं होने पर डॉक्टर से मिलें।",
  "detected_symptoms": ["fever", "cough", "body_ache"]
}
```

---

### ✅ Test Case 2.2: Sore Throat (Hindi)
**Input:** "मेरा गला दर्द करता है और बुखार है"  
**Language:** Hindi  
**Translation:** "My throat is sore and I have fever"

**Expected Disease:** फेरिंजाइटिस/गले का संक्रमण (Pharyngitis) - 85%  
**Expected Advice (Hindi):** "गुनगुने पानी से गरारे करें। गर्म तरल पदार्थ पिएं। दर्द के लिए पैरासेटामोल लें। अपनी आवाज़ को आराम दें।"

---

### ✅ Test Case 2.3: Food Poisoning (Hindi)
**Input:** "मुझे दस्त, मतली और बुखार है"  
**Language:** Hindi  
**Translation:** "I have loose motions, nausea and fever"

**Expected Disease:** गैस्ट्रोएंटेराइटिस (Gastroenteritis) - 87%  
**Expected Advice (Hindi):** "ओरल रीहाइड्रेशन साल्ट के साथ हाइड्रेटेड रहें। शुरुआत में ठोस भोजन से बचें। पूरी तरह आराम करें।"

---

### ✅ Test Case 2.4: Fever (Hindi)
**Input:** "मुझे बुखार है"  
**Language:** Hindi  
**Translation:** "I have fever"

**Expected Disease:** वायरल बुखार (Viral Fever) - 76%

---

### ✅ Test Case 2.5: Headache (Hindi)
**Input:** "मेरे को सिरदर्द है"  
**Language:** Hindi  
**Translation:** "I have a headache"

**Expected Disease:** सिरदर्द/माइग्रेन (Headache/Migraine) - 77%

---

## 🇮🇳 Tamil Test Cases

### ✅ Test Case 3.1: Flu Infection (Tamil)
**Input:** "எனக்கு காய்ச்சல், இருமல் மற்றும் உடல் வலி உள்ளது"  
**Language:** Tamil  
**Translation:** "I have fever, cough and body pain"

**Expected Output:**
```json
{
  "disease": "வைரஸ் இன்ஃப்ளூவன்ஸா (காய்ச்சல் தொற்று)",
  "confidence": 92,
  "severity": "moderate",
  "isEmergency": false,
  "language": "ta",
  "advice": "முழுமையாக ஆराம் செய்யுங்கள். நாளொன்றுக்கு 3-4 லிட்டர் திரவம் குடியுங்கள். காய்ச்சலுக்கு ஒவ்வொரு 6 மணிக்கு பாராசிட்டமால் 500 மி.கி எடுத்துக்கொள்ளுங்கள்.",
  "detected_symptoms": ["fever", "cough", "body_ache"]
}
```

---

### ✅ Test Case 3.2: Sore Throat (Tamil)
**Input:** "எனக்கு தொண்டை வலி மற்றும் காய்ச்சல் உள்ளது"  
**Language:** Tamil  
**Translation:** "My throat is sore and I have fever"

**Expected Disease:** தொண்டை தொற்று (Pharyngitis) - 85%  
**Expected Advice (Tamil):** "உப்புநீரால் வாய் கொப்பளிக்கவும். வெந்நீர் குடிக்கவும். வலிக்கு பாராசிட்டமால் எடுத்துக்கொள்ளுங்கள்."

---

### ✅ Test Case 3.3: Loose Motions (Tamil)
**Input:** "எனக்கு வயிற்றுப்போக்கு, குமட்டல் மற்றும் காய்ச்சல் உள்ளது"  
**Language:** Tamil  
**Translation:** "I have loose motions, nausea and fever"

**Expected Disease:** வயிற்று தொற்று (Gastroenteritis) - 87%

---

### ✅ Test Case 3.4: Cough (Tamil)
**Input:** "எனக்கு கடுமையான இருமல் உள்ளது"  
**Language:** Tamil  
**Translation:** "I have severe cough"

**Expected Disease:** சுவாசக் கோளாறு (Respiratory Condition) - 74%

---

### ✅ Test Case 3.5: Rash (Tamil)
**Input:** "எனக்கு தோல் சொறி மற்றும் அரிப்பு உள்ளது"  
**Language:** Tamil  
**Translation:** "I have rash and itching on skin"

**Expected Disease:** ஒவ்வாமை தோல் அழற்சி (Allergic Dermatitis) - 84%

---

## 🇮🇳 Telugu Test Cases

### ✅ Test Case 4.1: Flu Infection (Telugu)
**Input:** "నాకు జ్వరం, దగ్గు మరియు శరీర నొప్పి ఉంది"  
**Language:** Telugu  
**Translation:** "I have fever, cough and body pain"

**Expected Output:**
```json
{
  "disease": "వైరల్ ఇన్ఫ్లూయెంజా (ఫ్లూ సంక్రమణ)",
  "confidence": 92,
  "severity": "moderate",
  "isEmergency": false,
  "language": "te",
  "advice": "పూర్తిగా విశ్రాంతి తీసుకోండి. రోజుకు 3-4 లీటర్ల ద్రవం తాగండి. జ్వరానికి ప్రతి 6 గంటలకు పారాసెటమోల్ 500 మిల్లీగ్రాম తీసుకోండి.",
  "detected_symptoms": ["fever", "cough", "body_ache"]
}
```

---

### ✅ Test Case 4.2: Sore Throat (Telugu)
**Input:** "నాకు గొంతు నొప్పి మరియు జ్వరం ఉంది"  
**Language:** Telugu  
**Translation:** "My throat is sore and I have fever"

**Expected Disease:** గుండెర్ అంటువ్యాధి (Pharyngitis) - 85%  
**Expected Advice (Telugu):** "ఉప్పునీటితో గర్గరలు చేయండి. వేడి పానీయాలు తాగండి. నొప్పికి పారాసెటమోల్ తీసుకోండి."

---

### ✅ Test Case 4.3: Stomach Issues (Telugu)
**Input:** "నాకు విరేచనం, వికారం మరియు జ్వరం ఉంది"  
**Language:** Telugu  
**Translation:** "I have loose motions, nausea and fever"

**Expected Disease:** గ్యాస్ట్రోఎంటెరిటిస్ (Gastroenteritis) - 87%

---

### ✅ Test Case 4.4: Headache (Telugu)
**Input:** "నాకు తలనొప్పి ఉంది"  
**Language:** Telugu  
**Translation:** "I have a headache"

**Expected Disease:** తలనొప్పి/మైగ్రేన్ (Headache/Migraine) - 77%

---

### ✅ Test Case 4.5: Breathing Issues (Telugu)
**Input:** "నాకు శ్వాస సమస్య మరియు దగ్గు ఉంది"  
**Language:** Telugu  
**Translation:** "I have breathing difficulty and cough"

**Expected Disease:** శ్వాసనాళ్ల అంటువ్యాధి (Bronchitis) - 83%

---

## 📊 Multilingual Test Summary

| Language | Test Cases | Diagnoses Covered |
|----------|-----------|------------------|
| 🇬🇧 English | 3 | Flu, Pharyngitis, Gastroenteritis |
| 🇮🇳 Hindi | 5 | Flu, Pharyngitis, Gastroenteritis, Fever, Headache |
| 🇮🇳 Tamil | 5 | Flu, Pharyngitis, Gastroenteritis, Cough, Rash |
| 🇮🇳 Telugu | 5 | Flu, Pharyngitis, Gastroenteritis, Headache, Bronchitis |

---

## Testing Guidelines

### ✅ Success Criteria

Each multilingual test should:
1. ✅ **Accept input** in the specified language
2. ✅ **Detect language** correctly (en, hi, ta, te)
3. ✅ **Return diagnosis** in the same language
4. ✅ **Provide advice** in the same language
5. ✅ **Match confidence score** (±2%)
6. ✅ **Match severity level**

---

## How to Test

### Option 1: Automated Multilingual Test
```bash
python test_multilingual_predictions.py
```

Output will show:
```
🌍 Multilingual AI Prediction Tests
═══════════════════════════════════

Test #1: Hindi - Flu Infection
   Input: "मुझे बुखार, खांसी और शरीर दर्द है"
   Detected Language: Hindi (hi)
   Disease: वायरल इनफ्लूएंजा (फ्लू संक्रमण)
   Advice Language: Hindi
   ✅ PASS

[Results for all 18 tests]
📊 Success Rate: 100%
```

### Option 2: Manual Testing
1. Open frontend on http://localhost:3002
2. Select language preference (Hindi/Tamil/Telugu)
3. Type symptoms in that language
4. Verify diagnosis and advice are in the same language

### Option 3: Test Single Language
```python
# Test Hindi
python -c "
from test_multilingual_predictions import test_prediction
result = test_prediction('मुझे बुखार, खांसी और शरीर दर्द है')
print(result['disease'])
print(result['advice'])
"
```

---

## Expected Language Codes

- `en` → English
- `hi` → Hindi (हिन्दी)
- `ta` → Tamil (தமிழ்)
- `te` → Telugu (తెలుగు)

---

## Key Points

✅ **Language Detection:** Automatic based on input text  
✅ **Same Language Response:** All text returned in input language  
✅ **Medical Terms:** Localized disease names and advice  
✅ **Cultural Context:** Advice uses familiar remedies and practices  
✅ **Consistency:** Same diagnosis rules apply across all languages

---

## Notes

- If language detection fails, system defaults to English
- Mixed language inputs may be detected as primary language
- All medical advice adapted for local healthcare context
- Disease names translated accurately maintaining medical terminology


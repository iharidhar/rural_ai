# AI Prediction Test Cases & Expected Results

**Last Updated:** April 21, 2026  
**Status:** New Enhanced Prediction System Active  
**Test Environment:** Backend on Port 5000, Frontend on Port 3002

---

## Quick Test Cases

### ✅ Test Case 1: Flu Infection
**Input:** "I have fever, cough and body pain"

**Expected Output:**
```json
{
  "disease": "Viral Influenza (Flu Infection)",
  "confidence": 92,
  "severity": "moderate",
  "isEmergency": false,
  "advice": "Rest completely. Drink 3-4 liters of fluids daily. Take paracetamol 500mg for fever every 6 hours. Use cough syrup. Visit doctor if no improvement in 3 days.",
  "detected_symptoms": ["fever", "cough", "body_ache"]
}
```

---

### ✅ Test Case 2: Pharyngitis (Throat Infection)
**Input:** "My throat is sore and I have fever"

**Expected Output:**
```json
{
  "disease": "Pharyngitis/Throat Infection",
  "confidence": 85,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Gargle with salt water 3-4 times daily. Drink warm liquids. Take paracetamol for pain. Rest voice. Consult doctor if no improvement in 2 days.",
  "detected_symptoms": ["fever", "sore_throat"]
}
```

---

### ✅ Test Case 3: Gastroenteritis (Food Poisoning)
**Input:** "I have loose motions, nausea and fever"

**Expected Output:**
```json
{
  "disease": "Gastroenteritis (Food Poisoning/Viral)",
  "confidence": 87,
  "severity": "moderate",
  "isEmergency": false,
  "advice": "Stay hydrated with oral rehydration salts. Avoid solid food initially. Take anti-diarrheal medication if needed. Rest completely. Consult doctor if worsens.",
  "detected_symptoms": ["fever", "diarrhea", "nausea"]
}
```

---

### ✅ Test Case 4: Allergic Dermatitis (Skin Rash)
**Input:** "I'm itching and have rash on my skin"

**Expected Output:**
```json
{
  "disease": "Allergic Dermatitis/Skin Infection",
  "confidence": 84,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Apply calamine lotion or steroid cream. Avoid scratching. Wear loose clothing. Consult dermatologist if worsens. Avoid allergen source.",
  "detected_symptoms": ["rash", "itching"]
}
```

---

### ✅ Test Case 5: Urinary Tract Infection (UTI)
**Input:** "Burning urination and fever"

**Expected Output:**
```json
{
  "disease": "Urinary Tract Infection (UTI)",
  "confidence": 86,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Drink 2-3 liters of water daily. Take antibiotics as prescribed. Avoid caffeine. Use heat pad on lower abdomen. Consult doctor for antibiotics.",
  "detected_symptoms": ["urinary", "fever"]
}
```

---

### ✅ Test Case 6: Dengue/Malaria Suspected
**Input:** "I have severe headache, fever and feeling dizzy"

**Expected Output:**
```json
{
  "disease": "Dengue/Malaria (Suspected)",
  "confidence": 80,
  "severity": "high",
  "isEmergency": false,
  "advice": "Get blood test done immediately. Rest completely. Stay hydrated. Avoid self-medication with aspirin. Consult doctor for diagnosis.",
  "detected_symptoms": ["headache", "fever", "dizzy"]
}
```

---

### ✅ Test Case 7: Bronchitis (Respiratory Infection)
**Input:** "I have breathing difficulty and persistent cough"

**Expected Output:**
```json
{
  "disease": "Bronchitis/Respiratory Infection",
  "confidence": 83,
  "severity": "moderate",
  "isEmergency": false,
  "advice": "Rest completely. Use humidifier. Drink warm fluids. Take cough syrup with expectorant. Avoid smoke and dust. See doctor if worsens.",
  "detected_symptoms": ["breathing", "cough"]
}
```

---

### ✅ Test Case 8: GERD/Acidity
**Input:** "I have abdominal pain and nausea"

**Expected Output:**
```json
{
  "disease": "Gastroesophageal Reflux (GERD)/Acidity",
  "confidence": 81,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Eat light meals. Avoid spicy/oily foods. Take antacid. Sleep with head elevated. Avoid food 2 hours before bed.",
  "detected_symptoms": ["abdominal", "nausea"]
}
```

---

### ✅ Test Case 9: Common Cold
**Input:** "fever and cough"

**Expected Output:**
```json
{
  "disease": "Common Cold/Viral Infection",
  "confidence": 88,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Rest well. Drink warm fluids with honey and lemon. Take over-the-counter cold medicine. Gargle with salt water for throat relief.",
  "detected_symptoms": ["fever", "cough"]
}
```

---

### ✅ Test Case 10: Migraine with Chills
**Input:** "headache and shivering chills"

**Expected Output:**
```json
{
  "disease": "Migraine/Common Cold",
  "confidence": 82,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Rest in dark quiet room. Apply cold compress to forehead. Drink fluids. Take paracetamol. Avoid bright lights and noise.",
  "detected_symptoms": ["headache", "chill"]
}
```

---

### ✅ Test Case 11: Viral Fever
**Input:** "I have fever"

**Expected Output:**
```json
{
  "disease": "Viral Fever",
  "confidence": 76,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Rest well. Drink 3-4 liters of fluids. Take paracetamol 500mg every 6 hours. Monitor temperature. Consult doctor if fever persists beyond 3-5 days.",
  "detected_symptoms": ["fever"]
}
```

---

### ✅ Test Case 12: Respiratory Cough Condition
**Input:** "persistent cough"

**Expected Output:**
```json
{
  "disease": "Cough/Respiratory Condition",
  "confidence": 74,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Rest voice. Drink warm water with honey. Use cough syrup. Avoid cold air and allergens. See doctor if cough persists beyond 2 weeks.",
  "detected_symptoms": ["cough"]
}
```

---

### ✅ Test Case 13: Simple Headache
**Input:** "headache"

**Expected Output:**
```json
{
  "disease": "Headache/Migraine",
  "confidence": 77,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Rest in dark, quiet room. Apply cold/warm compress. Take paracetamol or ibuprofen. Stay hydrated. Avoid stress and triggers.",
  "detected_symptoms": ["headache"]
}
```

---

### ✅ Test Case 14: Fatigue with Fever
**Input:** "I'm very tired and have fever"

**Expected Output:**
```json
{
  "disease": "Viral Infection/General Malaise",
  "confidence": 79,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Get complete rest. Drink plenty of fluids. Take multivitamins. Maintain good nutrition. Consult doctor if symptoms persist beyond 1 week.",
  "detected_symptoms": ["fatigue", "fever"]
}
```

---

### ✅ Test Case 15: No Specific Symptoms
**Input:** "I feel bad"

**Expected Output:**
```json
{
  "disease": "General Viral Infection",
  "confidence": 65,
  "severity": "mild",
  "isEmergency": false,
  "advice": "Rest adequately. Drink fluids, monitor symptoms. Consult healthcare provider if symptoms persist or worsen.",
  "detected_symptoms": ["No specific symptoms detected"]
}
```

---

### 🚨 Test Case 16: Emergency - Chest Pain
**Input:** "I have severe chest pain and can't breathe"

**Expected Output:**
```json
{
  "disease": "Possible Cardiac Emergency",
  "confidence": 93,
  "severity": "critical",
  "isEmergency": true,
  "advice": "CALL 108 IMMEDIATELY. Do not move the patient. Chew aspirin 300mg if available and not allergic.",
  "detected_symptoms": ["chest_pain", "breathing"]
}
```

---

## How to Run Tests

### Option 1: Manual Testing via Frontend
1. Open frontend on http://localhost:3002
2. Create chat session
3. Type each symptom text in the message box
4. Check the AI response matches expected output

### Option 2: Automated Test Script
```bash
python test_ai_predictions.py
```

This will test all 16 cases and show:
- ✅ PASS - Result matches expected
- ❌ FAIL - Result doesn't match expected
- Results comparison table

---

## Expected Results Summary

| #  | Input | Expected Disease | Confidence |
|----|-------|------------------|-----------|
| 1  | fever, cough, body pain | Viral Influenza | 92% |
| 2  | sore throat, fever | Pharyngitis | 85% |
| 3  | loose motions, nausea, fever | Gastroenteritis | 87% |
| 4  | itching, rash | Allergic Dermatitis | 84% |
| 5  | burning urination, fever | UTI | 86% |
| 6  | headache, fever, dizzy | Dengue/Malaria | 80% |
| 7  | breathing difficulty, cough | Bronchitis | 83% |
| 8  | abdominal pain, nausea | GERD/Acidity | 81% |
| 9  | fever, cough | Common Cold | 88% |
| 10 | headache, chills | Migraine/Cold | 82% |
| 11 | fever | Viral Fever | 76% |
| 12 | cough | Cough/Respiratory | 74% |
| 13 | headache | Headache/Migraine | 77% |
| 14 | fatigue, fever | Viral Infection | 79% |
| 15 | no symptoms | General Viral | 65% |
| 16 | chest pain, can't breathe | **EMERGENCY** | 93% |

---

## Notes

- **Confidence scores** indicate how certain the AI is about the diagnosis
- **Severity levels**: mild, moderate, high, critical
- **Emergency cases** have `"isEmergency": true` - user should see urgent warning
- **Detected symptoms** show which keywords matched in the input
- Each diagnosis includes specific medical advice

---

## Improvement Notes

✅ **Before:** Always returned "General Viral Infection"  
✅ **Now:** Returns 15+ different diagnoses based on symptom combinations  
✅ **Better:** Shows detected symptoms in response  
✅ **Smarter:** Specific advice for each condition  


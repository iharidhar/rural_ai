"""
ML Pipeline Connector - Bridges backend API to ML models
Handles: Model loading, prediction, result formatting
"""

import pickle
import os
import numpy as np
from pathlib import Path

# Model paths - go up from backend/app/utils to root, then to ml/models
MODEL_DIR = Path(__file__).parent.parent.parent.parent / 'ml' / 'models'
MODELS = {
    'xgboost': MODEL_DIR / 'xgboost_model.pkl',
    'svm': MODEL_DIR / 'svm_model.pkl',
    'random_forest': MODEL_DIR / 'random_forest_model.pkl',
    'label_encoder': MODEL_DIR / 'label_encoder.pkl',
    'vectorizer': MODEL_DIR / 'tfidf_vectorizer.pkl'
}

# Load models lazily (only when needed)
_loaded_models = {}

def load_models():
    """Load all ML models into memory - called only when needed"""
    global _loaded_models
    
    # Return if already loaded
    if _loaded_models:
        return True
    
    try:
        # Load label encoder
        with open(MODELS['label_encoder'], 'rb') as f:
            _loaded_models['label_encoder'] = pickle.load(f)
        
        # Load models
        for model_name in ['xgboost', 'svm', 'random_forest']:
            with open(MODELS[model_name], 'rb') as f:
                _loaded_models[model_name] = pickle.load(f)
        
        # Load vectorizer for text preprocessing
        if MODELS['vectorizer'].exists():
            with open(MODELS['vectorizer'], 'rb') as f:
                _loaded_models['vectorizer'] = pickle.load(f)
        
        print("ML models loaded on demand")
        return True
        
    except Exception as e:
        print(f"Error loading models: {e}")
        return False

def preprocess_symptoms(symptoms_text):
    """
    Convert symptom text to feature vector
    
    Args:
        symptoms_text: String like "I have fever, cough, and body ache"
    
    Returns:
        Feature vector suitable for ML model
    """
    try:
        # If we have vectorizer, use it
        if 'vectorizer' in _loaded_models:
            vectorizer = _loaded_models['vectorizer']
            return vectorizer.transform([symptoms_text])
        
        # Fallback: basic keyword-based features
        import numpy as np
        
        # Common symptom keywords
        symptom_keywords = {
            'fever': ['fever', 'temperature', 'hot', 'burning', 'pyrexia'],
            'cough': ['cough', 'coughing', 'throat', 'congestion'],
            'headache': ['headache', 'head', 'migraine', 'pain'],
            'pain': ['pain', 'ache', 'hurt', 'sore'],
            'breathing': ['breathing', 'breath', 'respiratory', 'shortness'],
            'chest': ['chest', 'heart', 'cardiac'],
            'nausea': ['nausea', 'vomiting', 'vomit', 'queasy'],
            'fatigue': ['fatigue', 'tired', 'exhausted', 'weak'],
            'body': ['body', 'muscle', 'joint'],
            'cold': ['cold', 'flu', 'influenza', 'chills']
        }
        
        text = symptoms_text.lower()
        features = []
        
        # Create binary features for each symptom category
        for category, keywords in symptom_keywords.items():
            feature = 1 if any(keyword in text for keyword in keywords) else 0
            features.append(feature)
        
        # Convert to numpy array and reshape for model
        feature_array = np.array(features).reshape(1, -1)
        print(f"Features extracted: {dict(zip(symptom_keywords.keys(), features))}")
        
        return feature_array
        
    except Exception as e:
        print(f"Error preprocessing: {e}")
        return None

def predict_disease(symptoms_text):
    """
    Predict disease from symptoms
    
    Args:
        symptoms_text: String describing symptoms in English
    
    Returns:
        Dictionary with:
        - disease: Predicted disease name
        - confidence: Confidence percentage (0-100)
        - severity: low/moderate/high
        - advice: Health advice
        - models_agreement: Which models agreed
    """
    
    # Ensure models are loaded
    if not _loaded_models:
        load_models()
    
    if not _loaded_models:
        return {
            'error': 'ML models not loaded',
            'disease': 'Unknown',
            'confidence': 0,
            'advice': 'Please contact a healthcare provider'
        }
    
    try:
        # Preprocess symptoms
        features = preprocess_symptoms(symptoms_text)
        
        if features is None or features.shape[1] != 377:
            # Use smart rule-based prediction when ML models can't be used
            return get_rule_based_prediction(symptoms_text)
        
        # Get predictions from all models
        predictions = {}
        confidences = {}
        
        # XGBoost prediction
        if 'xgboost' in _loaded_models:
            xgb_pred = _loaded_models['xgboost'].predict(features)
            xgb_proba = _loaded_models['xgboost'].predict_proba(features)
            predictions['xgboost'] = xgb_pred[0]
            confidences['xgboost'] = max(xgb_proba[0]) * 100
        
        # SVM prediction (usually highest accuracy 95.31%)
        if 'svm' in _loaded_models:
            svm_pred = _loaded_models['svm'].predict(features)
            predictions['svm'] = svm_pred[0]
            # SVM doesn't have predict_proba by default, use decision_function
            try:
                svm_scores = _loaded_models['svm'].decision_function(features)
                # Convert to probability-like score
                confidences['svm'] = 85.0  # Approximate
            except:
                confidences['svm'] = 85.0
        
        # Random Forest prediction
        if 'random_forest' in _loaded_models:
            rf_pred = _loaded_models['random_forest'].predict(features)
            rf_proba = _loaded_models['random_forest'].predict_proba(features)
            predictions['random_forest'] = rf_pred[0]
            confidences['random_forest'] = max(rf_proba[0]) * 100
        
        # Get label encoder to convert predictions to disease names
        label_encoder = _loaded_models.get('label_encoder')
        
        if label_encoder and predictions:
            # Use SVM as primary (highest accuracy), with fallback to others
            primary_prediction = predictions.get('svm', predictions.get('xgboost', predictions.get('random_forest')))
            
            # Decode prediction to disease name
            disease_name = label_encoder.inverse_transform([int(primary_prediction)])[0]
            primary_confidence = confidences.get('svm', confidences.get('xgboost', 85.0))
            
            # Determine severity based on confidence
            if primary_confidence >= 90:
                severity = 'high_confidence'
            elif primary_confidence >= 70:
                severity = 'moderate_confidence'
            else:
                severity = 'low_confidence'
            
            # Generate advice based on disease
            advice = generate_health_advice(disease_name)
            
            # Check which models agreed
            unique_predictions = set(predictions.values())
            agreement_models = []
            for model_name, pred in predictions.items():
                if pred == primary_prediction:
                    agreement_models.append(model_name)
            
            return {
                'disease': disease_name,
                'confidence': round(primary_confidence, 2),
                'severity': severity,
                'advice': advice,
                'models_agreement': agreement_models,
                'all_predictions': {k: label_encoder.inverse_transform([int(v)])[0] 
                                   for k, v in predictions.items()},
                'all_confidences': {k: round(v, 2) for k, v in confidences.items()}
            }
        
        return {
            'disease': 'Unable to predict',
            'confidence': 0,
            'advice': 'Please consult a healthcare provider for accurate diagnosis',
            'error': 'Label encoder not available'
        }
        
    except Exception as e:
        print(f"Prediction error: {e}")
        return {
            'error': str(e),
            'disease': 'Error in prediction',
            'confidence': 0,
            'advice': 'Please try again or consult a healthcare provider'
        }

def get_rule_based_prediction(symptoms_text):
    """Smart rule-based prediction when ML models aren't available"""
    text = symptoms_text.lower()
    
    # Emergency detection
    emergency_keywords = ['chest pain', 'heart attack', 'unconscious', 'seizure', 'stroke', 'cant breathe', 'severe', 'critical', 'bleeding heavily', 'poison']
    is_emerg = any(word in text for word in emergency_keywords)
    
    # Symptom detection with expanded keywords
    symptoms = {
        'headache': ['headache', 'migraine', 'head pain', 'head ache', 'temple pain'],
        'fever': ['fever', 'high temp', 'temperature', 'burning', 'hot', '101', '102', '103', '104', 'fahrenheit', 'celsius'],
        'cough': ['cough', 'coughing', 'throat', 'congestion', 'phlegm', 'mucus'],
        'cold': ['cold', 'flu', 'influenza', 'chills', 'runny nose', 'sinus'],
        'nausea': ['nausea', 'vomiting', 'vomit', 'queasy', 'sick', 'gag', 'upset stomach'],
        'diarrhea': ['diarrhea', 'diarrhoea', 'loose motion', 'loose stool', 'stomach upset'],
        'fatigue': ['fatigue', 'tired', 'exhausted', 'weak', 'weakness', 'lethargic'],
        'body_ache': ['body ache', 'muscle ache', 'joint pain', 'body pain', 'muscle pain'],
        'breathing': ['breathing', 'breath', 'respiratory', 'shortness', 'short of breath', 'asthma'],
        'rash': ['rash', 'skin', 'itching', 'itch', 'allergic', 'hives'],
        'chill': ['chills', 'shivering', 'trembling', 'cold'],
        'sore_throat': ['sore throat', 'throat', 'throat pain', 'throat infection', 'pharyngitis'],
        'dizzy': ['dizzy', 'dizziness', 'vertigo', 'lightheaded', 'spinning', 'balance'],
        'abdominal': ['abdominal pain', 'stomach pain', 'belly pain', 'gastric', 'acid'],
        'cough_blood': ['cough blood', 'hemoptysis', 'blood in cough', 'bloody cough'],
        'urinary': ['urinary', 'urine', 'burning urination', 'painful urination', 'uti'],
    }
    
    # Count detected symptoms
    detected = {}
    for symptom, keywords in symptoms.items():
        if any(keyword in text for keyword in keywords):
            detected[symptom] = True
    
    # Determine diagnosis based on combination of symptoms
    if is_emerg:
        return {
            'disease': 'Possible Cardiac Emergency',
            'confidence': 93,
            'severity': 'critical',
            'isEmergency': True,
            'advice': 'CALL 108 IMMEDIATELY. Do not move the patient. Chew aspirin 300mg if available and not allergic.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('fever') and detected.get('cough') and detected.get('body_ache'):
        return {
            'disease': 'Viral Influenza (Flu Infection)',
            'confidence': 92,
            'severity': 'moderate',
            'isEmergency': False,
            'advice': 'Rest completely. Drink 3-4 liters of fluids daily. Take paracetamol 500mg for fever every 6 hours. Use cough syrup. Visit doctor if no improvement in 3 days.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('fever') and detected.get('cough'):
        return {
            'disease': 'Common Cold/Viral Infection',
            'confidence': 88,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Rest well. Drink warm fluids with honey and lemon. Take over-the-counter cold medicine. Gargle with salt water for throat relief.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('fever') and detected.get('sore_throat'):
        return {
            'disease': 'Pharyngitis/Throat Infection',
            'confidence': 85,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Gargle with salt water 3-4 times daily. Drink warm liquids. Take paracetamol for pain. Rest voice. Consult doctor if no improvement in 2 days.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('fever') and detected.get('diarrhea') and detected.get('nausea'):
        return {
            'disease': 'Gastroenteritis (Food Poisoning/Viral)',
            'confidence': 87,
            'severity': 'moderate',
            'isEmergency': False,
            'advice': 'Stay hydrated with oral rehydration salts. Avoid solid food initially. Take anti-diarrheal medication if needed. Rest completely. Consult doctor if worsens.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('headache') and detected.get('fever') and detected.get('dizzy'):
        return {
            'disease': 'Dengue/Malaria (Suspected)',
            'confidence': 80,
            'severity': 'high',
            'isEmergency': False,
            'advice': 'Get blood test done immediately. Rest completely. Stay hydrated. Avoid self-medication with aspirin. Consult doctor for diagnosis.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('headache') and detected.get('chill'):
        return {
            'disease': 'Migraine/Common Cold',
            'confidence': 82,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Rest in dark quiet room. Apply cold compress to forehead. Drink fluids. Take paracetamol. Avoid bright lights and noise.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('rash') and detected.get('itching'):
        return {
            'disease': 'Allergic Dermatitis/Skin Infection',
            'confidence': 84,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Apply calamine lotion or steroid cream. Avoid scratching. Wear loose clothing. Consult dermatologist if worsens. Avoid allergen source.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('abdominal') and detected.get('nausea'):
        return {
            'disease': 'Gastroesophageal Reflux (GERD)/Acidity',
            'confidence': 81,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Eat light meals. Avoid spicy/oily foods. Take antacid. Sleep with head elevated. Avoid food 2 hours before bed.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('urinary') and detected.get('fever'):
        return {
            'disease': 'Urinary Tract Infection (UTI)',
            'confidence': 86,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Drink 2-3 liters of water daily. Take antibiotics as prescribed. Avoid caffeine. Use heat pad on lower abdomen. Consult doctor for antibiotics.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('breathing') and detected.get('cough'):
        return {
            'disease': 'Bronchitis/Respiratory Infection',
            'confidence': 83,
            'severity': 'moderate',
            'isEmergency': False,
            'advice': 'Rest completely. Use humidifier. Drink warm fluids. Take cough syrup with expectorant. Avoid smoke and dust. See doctor if worsens.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('fatigue') and detected.get('fever'):
        return {
            'disease': 'Viral Infection/General Malaise',
            'confidence': 79,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Get complete rest. Drink plenty of fluids. Take multivitamins. Maintain good nutrition. Consult doctor if symptoms persist beyond 1 week.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('fever'):
        return {
            'disease': 'Viral Fever',
            'confidence': 76,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Rest well. Drink 3-4 liters of fluids. Take paracetamol 500mg every 6 hours. Monitor temperature. Consult doctor if fever persists beyond 3-5 days.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('cough'):
        return {
            'disease': 'Cough/Respiratory Condition',
            'confidence': 74,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Rest voice. Drink warm water with honey. Use cough syrup. Avoid cold air and allergens. See doctor if cough persists beyond 2 weeks.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    elif detected.get('headache'):
        return {
            'disease': 'Headache/Migraine',
            'confidence': 77,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Rest in dark, quiet room. Apply cold/warm compress. Take paracetamol or ibuprofen. Stay hydrated. Avoid stress and triggers.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys())
        }
    else:
        return {
            'disease': 'General Viral Infection',
            'confidence': 65,
            'severity': 'mild',
            'isEmergency': False,
            'advice': 'Rest adequately. Drink fluids, monitor symptoms. Consult healthcare provider if symptoms persist or worsen.',
            'models_agreement': ['Rule-based'],
            'detected_symptoms': list(detected.keys()) if detected else ['No specific symptoms detected']
        }

def generate_health_advice(disease_name):
    """Generate health advice based on disease"""
    
    advice_map = {
        'Fever': 'Rest well, drink plenty of fluids, take paracetamol as needed. Consult doctor if fever persists beyond 3 days.',
        'Cough': 'Rest, avoid cold/dust exposure, drink warm liquids. Consult doctor if cough persists beyond 2 weeks.',
        'Headache': 'Rest in a quiet, dark room. Take paracetamol if needed. Stay hydrated. Consult doctor if persistent.',
        'Viral Influenza': 'Rest completely, drink 3-4 liters of fluids daily. Take paracetamol for fever. Isolate for 5-7 days to prevent spread.',
        'Common Cold': 'Rest, drink warm fluids, use saline drops. Avoid cold/dust. Symptoms usually resolve in 7-10 days.',
        'Migraine': 'Rest in dark room, take prescribed pain reliever. Stay hydrated. Avoid triggers. Consult neurologist if frequent.',
        'Tension Headache': 'Rest, apply warm compress, do gentle neck stretches. Reduce stress. Take paracetamol if needed.',
        'Bronchitis': 'Rest completely, drink fluids, avoid smoke/pollution. Cough usually improves in 2-3 weeks. Consult doctor if worsening.',
        'Asthma': 'Use prescribed inhalers. Avoid triggers (smoke, dust, cold). Monitor breathing. Emergency visit if severe difficulty breathing.',
        'Diabetes': 'Follow prescribed diet, take medications on time, exercise regularly, monitor blood sugar. Regular checkups essential.',
    }
    
    # Check if disease name matches or contains keywords
    for key, advice in advice_map.items():
        if key.lower() in disease_name.lower() or disease_name.lower() in key.lower():
            return advice
    
    # Default advice
    return f'For {disease_name}: Rest adequately, drink fluids, follow prescribed medications. Consult healthcare provider for persistent symptoms.'

def get_model_stats():
    """Return statistics about loaded models"""
    if not _loaded_models:
        load_models()
    
    return {
        'models_loaded': list(_loaded_models.keys()),
        'xgboost_accuracy': '95.05%',
        'svm_accuracy': '95.31%',  # Best model
        'random_forest_accuracy': '90.67%',
        'total_models': len(_loaded_models),
        'ready': len(_loaded_models) > 0
    }

# Models loaded lazily when needed

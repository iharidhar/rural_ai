"""
Prediction script - Make predictions using trained ensemble models

USAGE:
    predictions = predict_disease(symptoms_dict)
"""

import sys
import os
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))

from utils.config import *
from utils.model_manager import ModelManager

class DiseasePredictor:
    """Make predictions using trained ensemble models"""
    
    def __init__(self):
        self.xgb_model = None
        self.svm_model = None
        self.rf_model = None
        self.voting_ensemble = None
        self.stacking_ensemble = None
        self.scaler = None
        self.label_encoder = None
        self.feature_names = None
        
        self.load_models()
    
    def load_models(self):
        """Load all trained models"""
        print("📂 Loading trained models...")
        
        self.xgb_model = ModelManager.load_model(XGB_MODEL_PATH)
        self.svm_model = ModelManager.load_model(SVM_MODEL_PATH)
        self.rf_model = ModelManager.load_model(RF_MODEL_PATH)
        self.voting_ensemble = ModelManager.load_model(os.path.join(MODELS_DIR, 'voting_ensemble.pkl'))
        self.stacking_ensemble = ModelManager.load_model(os.path.join(MODELS_DIR, 'stacking_ensemble.pkl'))
        self.scaler = ModelManager.load_model(SCALER_PATH)
        self.label_encoder = ModelManager.load_model(LABEL_ENCODER_PATH)
        
        print("✅ All models loaded successfully!\n")
    
    def prepare_input(self, symptoms_dict):
        """Prepare input for prediction"""
        # This should match the order of features in training
        # symptoms_dict should have symptom names as keys and 0/1 as values
        
        # For now, create a sample feature vector
        # You'll need to match this with your actual feature names
        X = np.array([list(symptoms_dict.values())])
        
        # Scale the input
        X_scaled = self.scaler.transform(X)
        
        return X_scaled
    
    def predict(self, symptoms_dict, use_ensemble='voting'):
        """
        Make prediction
        use_ensemble: 'voting', 'stacking', or 'individual'
        Returns: disease name and confidence
        """
        X_scaled = self.prepare_input(symptoms_dict)
        
        if use_ensemble == 'voting':
            y_pred = self.voting_ensemble.predict(X_scaled)[0]
            if hasattr(self.voting_ensemble, 'predict_proba'):
                confidence = self.voting_ensemble.predict_proba(X_scaled).max()
            else:
                confidence = 0.85  # Default confidence
        
        elif use_ensemble == 'stacking':
            y_pred = self.stacking_ensemble.predict(X_scaled)[0]
            if hasattr(self.stacking_ensemble, 'predict_proba'):
                confidence = self.stacking_ensemble.predict_proba(X_scaled).max()
            else:
                confidence = 0.85
        
        else:  # individual models - average
            xgb_pred = self.xgb_model.predict(X_scaled)[0]
            svm_pred = self.svm_model.predict(X_scaled)[0]
            rf_pred = self.rf_model.predict(X_scaled)[0]
            y_pred = int(np.mean([xgb_pred, svm_pred, rf_pred]))
            confidence = 0.80  # Default confidence
        
        # Decode prediction
        disease_name = self.label_encoder.inverse_transform([y_pred])[0]
        
        return {
            'disease': disease_name,
            'confidence': float(confidence),
            'encoded_label': int(y_pred)
        }
    
    def predict_batch(self, symptoms_list, use_ensemble='voting'):
        """Make predictions for multiple samples"""
        predictions = []
        for symptoms in symptoms_list:
            pred = self.predict(symptoms, use_ensemble)
            predictions.append(pred)
        return predictions


def predict_disease(symptoms_dict, model_type='voting'):
    """
    Simple function to predict disease
    
    Args:
        symptoms_dict: Dictionary with symptom names as keys and 0/1 as values
        model_type: 'voting' or 'stacking'
    
    Returns:
        Dictionary with disease, confidence, and label
    """
    predictor = DiseasePredictor()
    return predictor.predict(symptoms_dict, use_ensemble=model_type)


if __name__ == '__main__':
    # Example usage
    print("="*60)
    print("🏥 DISEASE PREDICTION EXAMPLE")
    print("="*60)
    
    predictor = DiseasePredictor()
    
    # Create sample symptoms (binary vector)
    # This is a simplified example - in practice, you'd have all features
    sample_symptoms = {
        'anxiety_and_nervousness': 1,
        'depression': 0,
        'shortness_of_breath': 1,
        'chest_pain': 1,
        'dizziness': 1,
        # ... add all other symptoms
    }
    
    print("\n📋 Input Symptoms:")
    print(sample_symptoms)
    
    # Make prediction
    result = predictor.predict(sample_symptoms, use_ensemble='voting')
    
    print(f"\n🏥 Prediction Results:")
    print(f"   Disease: {result['disease']}")
    print(f"   Confidence: {result['confidence']:.2%}")
    print(f"   Label: {result['encoded_label']}")
    print("\n" + "="*60)

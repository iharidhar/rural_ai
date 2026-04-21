"""
Model utilities for saving/loading models
"""

import joblib
import os

class ModelManager:
    """Save and load trained models"""
    
    @staticmethod
    def save_model(model, filepath):
        """Save model to disk"""
        try:
            # Create directory if it doesn't exist
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            joblib.dump(model, filepath)
            print(f"   ✅ Model saved: {filepath}")
            return True
        except Exception as e:
            print(f"   ❌ Error saving model: {str(e)}")
            return False
    
    @staticmethod
    def load_model(filepath):
        """Load model from disk"""
        try:
            model = joblib.load(filepath)
            print(f"   ✅ Model loaded: {filepath}")
            return model
        except Exception as e:
            print(f"   ❌ Error loading model: {str(e)}")
            return None
    
    @staticmethod
    def save_all_models(models_dict, base_dir):
        """Save multiple models"""
        print(f"\n💾 Saving All Models")
        print("-" * 50)
        
        for model_name, model in models_dict.items():
            filepath = os.path.join(base_dir, f"{model_name}_model.pkl")
            ModelManager.save_model(model, filepath)
    
    @staticmethod
    def load_all_models(model_names, base_dir):
        """Load multiple models"""
        print(f"\n📂 Loading Models")
        print("-" * 50)
        
        models = {}
        for model_name in model_names:
            filepath = os.path.join(base_dir, f"{model_name}_model.pkl")
            model = ModelManager.load_model(filepath)
            if model:
                models[model_name] = model
        
        return models

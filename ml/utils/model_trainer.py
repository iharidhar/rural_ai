"""
Model training utilities
"""

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from xgboost import XGBClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report, roc_auc_score
)
import time

class ModelTrainer:
    """Train and evaluate individual models"""
    
    def __init__(self):
        self.models = {}
        self.results = {}
    
    def train_xgboost(self, X_train, y_train, params=None):
        """Train XGBoost model"""
        print("\n🚀 Training XGBoost Model")
        print("-" * 50)
        
        if params is None:
            params = {
                'n_estimators': 100,
                'max_depth': 5,
                'learning_rate': 0.1,
                'subsample': 0.8,
                'colsample_bytree': 0.8,
                'random_state': 42,
                'objective': 'multi:softmax',
                'eval_metric': 'mlogloss',
                'num_class': len(np.unique(y_train))
            }
        else:
            # Ensure objective and num_class are set
            if 'objective' not in params:
                params['objective'] = 'multi:softmax'
            if 'eval_metric' not in params:
                params['eval_metric'] = 'mlogloss'
            if 'num_class' not in params:
                params['num_class'] = len(np.unique(y_train))
        
        start_time = time.time()
        model = XGBClassifier(**params)
        model.fit(X_train, y_train)
        training_time = time.time() - start_time
        
        self.models['xgboost'] = model
        print(f"   ✅ Training completed in {training_time:.2f}s")
        
        return model
    
    def train_svm(self, X_train, y_train, params=None):
        """Train Support Vector Machine model"""
        print("\n🚀 Training SVM Model")
        print("-" * 50)
        
        if params is None:
            params = {
                'kernel': 'rbf',
                'C': 1.0,
                'gamma': 'scale',
                'random_state': 42
            }
        
        start_time = time.time()
        model = SVC(**params, probability=True)
        model.fit(X_train, y_train)
        training_time = time.time() - start_time
        
        self.models['svm'] = model
        print(f"   ✅ Training completed in {training_time:.2f}s")
        
        return model
    
    def train_random_forest(self, X_train, y_train, params=None):
        """Train Random Forest model"""
        print("\n🚀 Training Random Forest Model")
        print("-" * 50)
        
        if params is None:
            params = {
                'n_estimators': 100,
                'max_depth': 15,
                'min_samples_split': 2,
                'min_samples_leaf': 1,
                'random_state': 42,
                'n_jobs': -1
            }
        
        start_time = time.time()
        model = RandomForestClassifier(**params)
        model.fit(X_train, y_train)
        training_time = time.time() - start_time
        
        self.models['random_forest'] = model
        print(f"   ✅ Training completed in {training_time:.2f}s")
        
        return model
    
    def evaluate_model(self, model_name, X_test, y_test):
        """Evaluate single model"""
        print(f"\n📊 Evaluating {model_name.upper()} Model")
        print("-" * 50)
        
        model = self.models.get(model_name)
        if model is None:
            print(f"   ❌ Model '{model_name}' not found")
            return None
        
        # Predictions
        y_pred = model.predict(X_test)
        
        # Metrics
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, average='weighted', zero_division=0)
        recall = recall_score(y_test, y_pred, average='weighted', zero_division=0)
        f1 = f1_score(y_test, y_pred, average='weighted', zero_division=0)
        
        metrics = {
            'accuracy': accuracy,
            'precision': precision,
            'recall': recall,
            'f1': f1,
            'predictions': y_pred
        }
        
        self.results[model_name] = metrics
        
        print(f"   Accuracy:  {accuracy:.4f}")
        print(f"   Precision: {precision:.4f}")
        print(f"   Recall:    {recall:.4f}")
        print(f"   F1-Score:  {f1:.4f}")
        
        return metrics
    
    def get_model(self, model_name):
        """Get trained model"""
        return self.models.get(model_name)
    
    def get_results(self):
        """Get all evaluation results"""
        return self.results
    
    def print_comparison(self):
        """Print model comparison"""
        print("\n" + "="*60)
        print("📈 MODEL COMPARISON")
        print("="*60)
        
        if not self.results:
            print("No results to compare")
            return
        
        # Create comparison table
        comparison_data = {
            'Model': [],
            'Accuracy': [],
            'Precision': [],
            'Recall': [],
            'F1-Score': []
        }
        
        for model_name, metrics in self.results.items():
            comparison_data['Model'].append(model_name)
            comparison_data['Accuracy'].append(f"{metrics['accuracy']:.4f}")
            comparison_data['Precision'].append(f"{metrics['precision']:.4f}")
            comparison_data['Recall'].append(f"{metrics['recall']:.4f}")
            comparison_data['F1-Score'].append(f"{metrics['f1']:.4f}")
        
        # Print as table
        import pandas as pd
        df = pd.DataFrame(comparison_data)
        print(df.to_string(index=False))
        print("="*60)

#!/usr/bin/env python3
"""
Quick ML Pipeline - Fast version without verbose output
Trains and saves models, then makes predictions
"""

import sys
sys.path.insert(0, 'utils')

from data_loader import DataLoader
from data_cleaner import DataCleaner
from data_preprocessor import DataPreprocessor
from model_trainer import ModelTrainer
from ensemble_model import EnsembleModel
from model_manager import ModelManager
from config import RAW_DATA_PATH, MODELS_DIR
import pandas as pd
import numpy as np
import pickle
import os

print("🚀 Quick ML Pipeline Starting...")

# Create models directory if it doesn't exist
os.makedirs(MODELS_DIR, exist_ok=True)

# ============ STEP 1: LOAD DATA ============
print("\n📥 Loading data...", end='', flush=True)
loader = DataLoader(RAW_DATA_PATH)
df = loader.load_data(nrows=25000)
print(" ✅")

# ============ STEP 2: CLEAN DATA ============
print("🧹 Cleaning data...", end='', flush=True)
cleaner = DataCleaner(df)
cleaner.clean_all()
df_clean = cleaner.get_cleaned_data()
print(" ✅")

# ============ STEP 3: PREPROCESS ============
print("🔧 Preprocessing...", end='', flush=True)
preprocessor = DataPreprocessor(df_clean)
preprocessor.preprocess_all()
X_train = preprocessor.X_train
X_test = preprocessor.X_test
y_train = preprocessor.y_train
y_test = preprocessor.y_test
le = preprocessor.label_encoder
print(" ✅")

# ============ STEP 4: TRAIN MODELS ============
print("🎯 Training models...", end='', flush=True)
trainer = ModelTrainer()
xgb_model = trainer.train_xgboost(X_train, y_train)
svm_model = trainer.train_svm(X_train, y_train)
rf_model = trainer.train_random_forest(X_train, y_train)
print(" ✅")

# ============ STEP 5: EVALUATE MODELS ============
print("📊 Evaluating models...", end='', flush=True)
trainer.xgb_model = xgb_model
trainer.svm_model = svm_model
trainer.rf_model = rf_model
xgb_metrics = trainer.evaluate_model('xgboost', X_test, y_test)
svm_metrics = trainer.evaluate_model('svm', X_test, y_test)
rf_metrics = trainer.evaluate_model('random_forest', X_test, y_test)
print(" ✅")

# ============ STEP 6-7: CREATE & EVALUATE ENSEMBLES ============
print("🏗️  Creating ensembles...", end='', flush=True)
ensemble = EnsembleModel(xgb_model, svm_model, rf_model)
voting_clf = ensemble.create_voting_ensemble(voting='soft', X_train=X_train, y_train=y_train)
stacking_clf = ensemble.create_stacking_ensemble(X_train=X_train, y_train=y_train)
print(" ✅")

print("📈 Evaluating ensembles...", end='', flush=True)
voting_metrics = ensemble.evaluate_voting_ensemble(X_test, y_test)
stacking_metrics = ensemble.evaluate_stacking_ensemble(X_test, y_test)
print(" ✅")

# ============ STEP 8: SAVE MODELS ============
print("💾 Saving models...", end='', flush=True)
manager = ModelManager()
manager.save_model(xgb_model, 'xgboost')
manager.save_model(svm_model, 'svm')
manager.save_model(rf_model, 'random_forest')
manager.save_model(voting_clf, 'voting_ensemble')
manager.save_model(stacking_clf, 'stacking_ensemble')
manager.save_label_encoder(le)
print(" ✅")

# ============ RESULTS ============
print("\n" + "="*60)
print("📊 FINAL RESULTS")
print("="*60)
print(f"\nXGBoost:           {xgb_metrics['accuracy']:.4f} accuracy")
print(f"SVM:               {svm_metrics['accuracy']:.4f} accuracy")
print(f"Random Forest:     {rf_metrics['accuracy']:.4f} accuracy")
print(f"Voting Ensemble:   {voting_metrics['accuracy']:.4f} accuracy")
print(f"Stacking Ensemble: {stacking_metrics['accuracy']:.4f} accuracy")

best_model = max(
    [('XGBoost', xgb_metrics), ('SVM', svm_metrics), ('RF', rf_metrics), 
     ('Voting', voting_metrics), ('Stacking', stacking_metrics)],
    key=lambda x: x[1]['accuracy']
)
print(f"\n⭐ Best Model: {best_model[0]} ({best_model[1]['accuracy']:.4f})")

# ============ STEP 3: MAKE PREDICTIONS ============
print("\n" + "="*60)
print("🔮 STEP 3: MAKING PREDICTIONS")
print("="*60)

# Create sample symptom data for predictions
sample_symptoms = {
    'anxiety and nervousness': 1,
    'depression': 1,
    'shortness of breath': 1,
    'chest tightness': 1,
    'palpitations': 0,
    'dizziness': 1,
    'headache after lumbar puncture': 0,
}

# Get all feature names (excluding target)
all_features = list(X_train.columns)

# Create sample input with all features
sample_input = pd.DataFrame([{feat: 0 for feat in all_features}])

# Update with our symptoms
for symptom, value in sample_symptoms.items():
    if symptom in sample_input.columns:
        sample_input[symptom] = value

print(f"\n📋 Sample Input (first 10 features):")
print(f"   {list(sample_input.iloc[0].head(10).items())}")

# Make predictions with best model
print(f"\n🎯 Predictions using {best_model[0]}:")
predictions = manager.predict(sample_input, model_name=best_model[0].lower().replace(' ', '_'))

if predictions is not None:
    predicted_class = predictions[0]
    predicted_disease = le.inverse_transform([predicted_class])[0]
    print(f"   Predicted Disease: {predicted_disease}")
    print(f"   Class: {predicted_class}")

print("\n✅ Pipeline Complete!")
print(f"📁 Models saved to: {MODELS_DIR}")

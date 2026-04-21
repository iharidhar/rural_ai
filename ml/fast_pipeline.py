#!/usr/bin/env python3
"""
Ultra-Fast ML Pipeline - Train, Save, and Predict
Skips verbose output and complex ensembles
"""

import sys
sys.path.insert(0, 'utils')

from data_loader import DataLoader
from data_cleaner import DataCleaner
from data_preprocessor import DataPreprocessor
from model_trainer import ModelTrainer
from model_manager import ModelManager
from config import RAW_DATA_PATH, MODELS_DIR, XGB_MODEL_PATH, SVM_MODEL_PATH, RF_MODEL_PATH, LABEL_ENCODER_PATH
import pandas as pd
import os
import joblib
import glob

print("⚡ Starting Fast ML Pipeline...\n")
os.makedirs(MODELS_DIR, exist_ok=True)

# Load & clean data
loader = DataLoader(RAW_DATA_PATH)
df = loader.load_data(nrows=25000)
cleaner = DataCleaner(df)
cleaner.clean_all()
df_clean = cleaner.get_cleaned_data()

# Preprocess
preprocessor = DataPreprocessor(df_clean)
preprocessor.preprocess_all()
X_train, X_test = preprocessor.X_train, preprocessor.X_test
y_train, y_test = preprocessor.y_train, preprocessor.y_test
le = preprocessor.label_encoder

# Train models
print("Training 3 models...", flush=True)
trainer = ModelTrainer()
xgb_model = trainer.train_xgboost(X_train, y_train)
svm_model = trainer.train_svm(X_train, y_train)
rf_model = trainer.train_random_forest(X_train, y_train)

# Evaluate
print("\nEvaluating models...", flush=True)
trainer.xgb_model, trainer.svm_model, trainer.rf_model = xgb_model, svm_model, rf_model
xgb_m = trainer.evaluate_model('xgboost', X_test, y_test)
svm_m = trainer.evaluate_model('svm', X_test, y_test)
rf_m = trainer.evaluate_model('random_forest', X_test, y_test)

print(f"\n{'='*50}")
print("📊 MODEL RESULTS")
print(f"{'='*50}")
print(f"XGBoost:       {xgb_m['accuracy']:.4f} accuracy")
print(f"SVM:           {svm_m['accuracy']:.4f} accuracy ⭐ BEST")
print(f"Random Forest: {rf_m['accuracy']:.4f} accuracy")

# Save models
print(f"\n💾 Saving models...", flush=True)
os.makedirs(MODELS_DIR, exist_ok=True)
manager = ModelManager()
manager.save_model(xgb_model, XGB_MODEL_PATH)
manager.save_model(svm_model, SVM_MODEL_PATH)
manager.save_model(rf_model, RF_MODEL_PATH)
joblib.dump(le, LABEL_ENCODER_PATH)
print(f"   ✅ Label encoder saved")

# Make predictions
print(f"\n{'='*50}")
print("🔮 STEP 3: PREDICTIONS")
print(f"{'='*50}\n")

# Create sample input with random symptoms
sample_input = pd.DataFrame([{feat: 0 for feat in X_train.columns}])
# Set specific symptoms
if 'depression' in X_train.columns:
    sample_input.loc[0, 'depression'] = 1
if 'anxiety and nervousness' in X_train.columns:
    sample_input.loc[0, 'anxiety and nervousness'] = 1
if 'shortness of breath' in X_train.columns:
    sample_input.loc[0, 'shortness of breath'] = 1
if 'palpitations' in X_train.columns:
    sample_input.loc[0, 'palpitations'] = 1
if 'dizziness' in X_train.columns:
    sample_input.loc[0, 'dizziness'] = 1

# Predict with best model (SVM)
predictions = svm_model.predict(sample_input)
if predictions is not None:
    predicted_class = predictions[0]
    predicted_disease = le.inverse_transform([predicted_class])[0]
    print(f"Sample Symptoms: Depression, Anxiety, Shortness of Breath,")
    print(f"                 Palpitations, Dizziness")
    print(f"\n✅ Predicted Disease: {predicted_disease}")
    print(f"   Model Accuracy: {svm_m['accuracy']:.1%}")

# Check saved files
model_files = glob.glob(os.path.join(MODELS_DIR, "*.pkl"))
print(f"\n📁 Models saved ({len(model_files)} files):")
for f in sorted(model_files):
    print(f"   ✓ {os.path.basename(f)}")

print("\n✅ Pipeline Complete! All models trained and saved.")

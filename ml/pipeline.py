"""
Main ML Pipeline - Complete workflow for training ensemble models

PIPELINE STEPS:
1. Load raw data
2. Explore data
3. Clean data
4. Preprocess data
5. Train individual models (XGBoost, SVM, Random Forest)
6. Create ensemble models (Voting & Stacking)
7. Evaluate all models
8. Save trained models
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

from utils.config import *
from utils.data_loader import DataLoader
from utils.data_cleaner import DataCleaner
from utils.data_preprocessor import DataPreprocessor
from utils.model_trainer import ModelTrainer
from utils.ensemble_model import EnsembleModel
from utils.model_manager import ModelManager

def print_header(title):
    """Print formatted section header"""
    print("\n" + "="*70)
    print(f"  {title}")
    print("="*70)

def main():
    """Execute complete ML pipeline"""
    
    print_header("🏥 RURAL CARE AI - ML PIPELINE")
    print("Training Ensemble Model: XGBoost + SVM + Random Forest\n")
    
    # ==================== STEP 1: LOAD DATA ====================
    print_header("STEP 1: LOADING DATA")
    loader = DataLoader(RAW_DATA_PATH)
    data = loader.load_data(nrows=25000)  # Load smaller sample for faster training
    
    if data is None:
        print("❌ Failed to load data. Exiting.")
        return
    
    loader.explore_data()
    
    # ==================== STEP 2: CLEAN DATA ====================
    print_header("STEP 2: CLEANING DATA")
    cleaner = DataCleaner(data)
    cleaned_data = cleaner.clean_all()
    print(f"\n✅ Data shape after cleaning: {cleaned_data.shape}")
    
    # ==================== STEP 3: PREPROCESS DATA ====================
    print_header("STEP 3: PREPROCESSING DATA")
    preprocessor = DataPreprocessor(cleaned_data)
    X_train, X_test, y_train, y_test = preprocessor.preprocess_all(
        train_size=TRAIN_SIZE,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE
    )
    
    # Get additional preprocessing objects
    preprocessing_data = preprocessor.get_data()
    label_encoder = preprocessing_data['label_encoder']
    scaler = preprocessing_data['scaler']
    
    # ==================== STEP 4: TRAIN INDIVIDUAL MODELS ====================
    print_header("STEP 4: TRAINING INDIVIDUAL MODELS")
    
    trainer = ModelTrainer()
    
    # Train XGBoost
    xgb_model = trainer.train_xgboost(X_train, y_train, XGB_PARAMS)
    
    # Train SVM
    svm_model = trainer.train_svm(X_train, y_train, SVM_PARAMS)
    
    # Train Random Forest
    rf_model = trainer.train_random_forest(X_train, y_train, RF_PARAMS)
    
    # ==================== STEP 5: EVALUATE INDIVIDUAL MODELS ====================
    print_header("STEP 5: EVALUATING INDIVIDUAL MODELS")
    
    xgb_metrics = trainer.evaluate_model('xgboost', X_test, y_test)
    svm_metrics = trainer.evaluate_model('svm', X_test, y_test)
    rf_metrics = trainer.evaluate_model('random_forest', X_test, y_test)
    
    trainer.print_comparison()
    
    # ==================== STEP 6: CREATE ENSEMBLE MODELS ====================
    print_header("STEP 6: CREATING ENSEMBLE MODELS")
    
    ensemble = EnsembleModel(xgb_model, svm_model, rf_model)
    
    # Create Voting Ensemble - fit with training data
    voting_ensemble = ensemble.create_voting_ensemble(voting='soft', X_train=X_train, y_train=y_train)
    
    # Create Stacking Ensemble - fit with training data
    stacking_ensemble = ensemble.create_stacking_ensemble(X_train=X_train, y_train=y_train)
    
    # ==================== STEP 7: EVALUATE ENSEMBLE MODELS ====================
    print_header("STEP 7: EVALUATING ENSEMBLE MODELS")
    
    voting_metrics = ensemble.evaluate_voting_ensemble(X_test, y_test)
    stacking_metrics = ensemble.evaluate_stacking_ensemble(X_test, y_test)
    
    # ==================== STEP 8: FINAL COMPARISON ====================
    print_header("STEP 8: FINAL MODEL COMPARISON")
    
    print("\n📊 ALL MODELS PERFORMANCE SUMMARY\n")
    
    all_results = {
        'XGBoost': xgb_metrics,
        'SVM': svm_metrics,
        'Random Forest': rf_metrics,
        'Voting Ensemble': voting_metrics,
        'Stacking Ensemble': stacking_metrics
    }
    
    # Print detailed comparison
    print(f"{'Model':<20} {'Accuracy':<12} {'Precision':<12} {'Recall':<12} {'F1-Score':<12}")
    print("-" * 68)
    
    for model_name, metrics in all_results.items():
        print(f"{model_name:<20} {metrics['accuracy']:<12.4f} {metrics['precision']:<12.4f} {metrics['recall']:<12.4f} {metrics['f1']:<12.4f}")
    
    print("-" * 68)
    
    # Find best model
    best_model = max(all_results.items(), key=lambda x: x[1]['f1'])
    print(f"\n🏆 Best Model: {best_model[0]} (F1-Score: {best_model[1]['f1']:.4f})")
    
    # ==================== STEP 9: SAVE MODELS ====================
    print_header("STEP 9: SAVING MODELS")
    
    # Create models directory if it doesn't exist
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    # Save individual models
    ModelManager.save_model(xgb_model, XGB_MODEL_PATH)
    ModelManager.save_model(svm_model, SVM_MODEL_PATH)
    ModelManager.save_model(rf_model, RF_MODEL_PATH)
    
    # Save ensemble models
    ModelManager.save_model(voting_ensemble, os.path.join(MODELS_DIR, 'voting_ensemble.pkl'))
    ModelManager.save_model(stacking_ensemble, os.path.join(MODELS_DIR, 'stacking_ensemble.pkl'))
    
    # Save preprocessing objects
    ModelManager.save_model(scaler, SCALER_PATH)
    ModelManager.save_model(label_encoder, LABEL_ENCODER_PATH)
    
    print("\n✅ All models saved successfully!")
    
    # ==================== COMPLETION ====================
    print_header("✅ PIPELINE COMPLETED SUCCESSFULLY")
    print("\n📁 Saved Models:")
    print(f"   • XGBoost: {XGB_MODEL_PATH}")
    print(f"   • SVM: {SVM_MODEL_PATH}")
    print(f"   • Random Forest: {RF_MODEL_PATH}")
    print(f"   • Voting Ensemble: {os.path.join(MODELS_DIR, 'voting_ensemble.pkl')}")
    print(f"   • Stacking Ensemble: {os.path.join(MODELS_DIR, 'stacking_ensemble.pkl')}")
    print(f"   • Scaler: {SCALER_PATH}")
    print(f"   • Label Encoder: {LABEL_ENCODER_PATH}")
    
    print("\n🚀 Next Steps:")
    print("   1. Use 'predict.py' to make predictions on new data")
    print("   2. Integrate trained models with backend API")
    print("   3. Deploy to production")
    print("\n" + "="*70 + "\n")

if __name__ == '__main__':
    main()

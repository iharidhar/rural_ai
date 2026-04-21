"""
Configuration settings for ML pipeline
"""

import os

# Data paths
RAW_DATA_PATH = r'C:\Users\harid\OneDrive\Desktop\ai medi\ml\raw data\Disease and symptoms dataset.csv'
PROCESSED_DATA_PATH = r'C:\Users\harid\OneDrive\Desktop\ai medi\ml\processed_data.csv'
CLEANED_DATA_PATH = r'C:\Users\harid\OneDrive\Desktop\ai medi\ml\cleaned_data.csv'

# Model paths
MODELS_DIR = r'C:\Users\harid\OneDrive\Desktop\ai medi\ml\models'
XGB_MODEL_PATH = os.path.join(MODELS_DIR, 'xgboost_model.pkl')
SVM_MODEL_PATH = os.path.join(MODELS_DIR, 'svm_model.pkl')
RF_MODEL_PATH = os.path.join(MODELS_DIR, 'random_forest_model.pkl')
ENSEMBLE_MODEL_PATH = os.path.join(MODELS_DIR, 'ensemble_model.pkl')
SCALER_PATH = os.path.join(MODELS_DIR, 'scaler.pkl')
LABEL_ENCODER_PATH = os.path.join(MODELS_DIR, 'label_encoder.pkl')

# Data processing
TEST_SIZE = 0.2
RANDOM_STATE = 42
TRAIN_SIZE = 0.8
VALIDATION_SIZE = 0.1

# Model hyperparameters
XGB_PARAMS = {
    'n_estimators': 50,
    'max_depth': 5,
    'learning_rate': 0.1,
    'subsample': 0.8,
    'colsample_bytree': 0.8,
    'random_state': RANDOM_STATE,
    'n_jobs': -1,
    'eval_metric': 'logloss'
}

SVM_PARAMS = {
    'kernel': 'rbf',
    'C': 1.0,
    'gamma': 'scale',
    'random_state': RANDOM_STATE
}

RF_PARAMS = {
    'n_estimators': 50,
    'max_depth': 15,
    'min_samples_split': 2,
    'min_samples_leaf': 1,
    'random_state': RANDOM_STATE,
    'n_jobs': -1
}

# Logging
LOG_LEVEL = 'INFO'

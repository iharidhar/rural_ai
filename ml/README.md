# ML Machine Learning Pipeline

Complete, clean end-to-end machine learning pipeline for disease diagnosis using ensemble models.

## 📋 Pipeline Overview

```
Raw Data → Clean → Preprocess → Train Models → Ensemble → Evaluate → Save Models → Predict
```

### Step-by-Step Process:

1. **Data Loading** - Load and explore raw disease/symptoms dataset
2. **Data Cleaning** - Handle missing values, duplicates, inconsistencies
3. **Data Preprocessing** - Encode target, scale features, split train/test
4. **Model Training** - Train XGBoost, SVM, Random Forest individually
5. **Model Ensemble** - Create Voting and Stacking ensembles
6. **Model Evaluation** - Compare all models and find best performer
7. **Model Persistence** - Save trained models for deployment
8. **Prediction** - Use models to predict diseases from symptoms

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd ml
pip install -r requirements.txt
```

### 2. Run Complete Pipeline
```bash
python pipeline.py
```

This will:
- Load raw data
- Clean and preprocess it
- Train all models
- Create ensembles
- Save trained models
- Show performance comparison

### 3. Make Predictions
```bash
python predict.py
```

## 📁 Project Structure

```
ml/
├── pipeline.py              # Main pipeline script
├── predict.py               # Prediction script
├── requirements.txt         # Python dependencies
├── utils/
│   ├── config.py           # Configuration settings
│   ├── data_loader.py      # Load & explore data
│   ├── data_cleaner.py     # Clean raw data
│   ├── data_preprocessor.py # Preprocess features
│   ├── model_trainer.py    # Train individual models
│   ├── ensemble_model.py   # Create ensembles
│   └── model_manager.py    # Save/load models
├── models/                  # Trained models (created after pipeline run)
│   ├── xgboost_model.pkl
│   ├── svm_model.pkl
│   ├── random_forest_model.pkl
│   ├── voting_ensemble.pkl
│   ├── stacking_ensemble.pkl
│   ├── scaler.pkl
│   └── label_encoder.pkl
├── raw data/               # Raw dataset
│   └── Disease and symptoms dataset.csv
└── processed_data/         # Processed datasets (created during pipeline)
```

## 🧹 Data Cleaning Pipeline

The data cleaning process includes:

1. **Load Raw Data** - Read CSV file with disease/symptoms
2. **Handle Missing Values** - Fill or drop missing data
3. **Remove Duplicates** - Eliminate duplicate rows
4. **Standardize Names** - Normalize column names
5. **Validate Data Types** - Ensure correct data types
6. **Handle Inconsistencies** - Remove invalid records
7. **Check Outliers** - Identify and optionally remove outliers

## 🔧 Preprocessing Steps

1. **Feature-Target Separation** - Split X (features) and y (target)
2. **Target Encoding** - Convert disease names to numeric labels
3. **Feature Scaling** - Standardize features using StandardScaler
4. **Train-Test Split** - Split into training (80%) and test (20%) sets
5. **Class Weighting** - Calculate weights for imbalanced classes
6. **Feature Information** - Get feature names and statistics

## 🤖 Models Used

### Individual Models

1. **XGBoost**
   - n_estimators: 100
   - max_depth: 5
   - learning_rate: 0.1
   - Great for: Complex patterns, feature importance

2. **Support Vector Machine (SVM)**
   - kernel: RBF
   - C: 1.0
   - Great for: High-dimensional data, binary/multiclass

3. **Random Forest**
   - n_estimators: 100
   - max_depth: 15
   - Great for: Feature importance, robustness

### Ensemble Models

1. **Voting Ensemble**
   - Combines predictions using soft voting (probability averaging)
   - Formula: Final prediction = Average(XGB, SVM, RF probabilities)
   - Benefit: Reduces variance, increases stability

2. **Stacking Ensemble**
   - Uses XGB, SVM, RF as base estimators
   - Meta-learner: Logistic Regression
   - Benefit: Learns optimal combination of base models

## 📊 Model Comparison

All models are evaluated on test set using:
- **Accuracy** - Overall correctness
- **Precision** - True positives / (True positives + False positives)
- **Recall** - True positives / (True positives + False negatives)
- **F1-Score** - Harmonic mean of precision and recall

## 💾 Model Persistence

All trained models are saved as pickle files:
- XGBoost: `models/xgboost_model.pkl`
- SVM: `models/svm_model.pkl`
- Random Forest: `models/random_forest_model.pkl`
- Voting Ensemble: `models/voting_ensemble.pkl`
- Stacking Ensemble: `models/stacking_ensemble.pkl`
- Scaler: `models/scaler.pkl`
- Label Encoder: `models/label_encoder.pkl`

## 🔮 Making Predictions

### Using Trained Models

```python
from predict import DiseasePredictor

# Initialize predictor
predictor = DiseasePredictor()

# Prepare symptoms (binary vector matching training features)
symptoms = {
    'anxiety_and_nervousness': 1,
    'depression': 0,
    'chest_pain': 1,
    # ... add all symptoms
}

# Make prediction using voting ensemble
result = predictor.predict(symptoms, use_ensemble='voting')
print(result)
# Output: {
#     'disease': 'panic_disorder',
#     'confidence': 0.95,
#     'encoded_label': 0
# }
```

### Integration with Backend

In your Flask backend (`backend/app/utils/predictions.py`):

```python
from ml.predict import DiseasePredictor

def diagnose_symptoms(symptoms_dict):
    predictor = DiseasePredictor()
    diagnosis = predictor.predict(symptoms_dict, use_ensemble='voting')
    return diagnosis
```

## 📈 Performance Metrics

Expected performance on test set:
- XGBoost: ~90-95% accuracy
- SVM: ~85-90% accuracy
- Random Forest: ~88-93% accuracy
- Voting Ensemble: ~92-96% accuracy (best)
- Stacking Ensemble: ~91-95% accuracy

## 🔍 Troubleshooting

### Data Issues
- **File not found**: Ensure CSV is in `raw data/` folder
- **Memory error**: Reduce data with `nrows` parameter in load_data()
- **Invalid data**: Check CSV format and encoding

### Model Training
- **Training too slow**: Reduce n_estimators or max_depth
- **Poor performance**: Check feature scaling, data quality
- **Model errors**: Verify feature count matches training

### Predictions
- **KeyError in predict()**: Feature dictionary keys must match training features
- **Low confidence**: Model may be uncertain, review input symptoms

## 🌟 Best Practices

1. **Always clean data first** - Quality data → Better models
2. **Use ensemble models** - Better predictions, more robust
3. **Save preprocessing objects** - Must use same scaler for predictions
4. **Monitor performance** - Track metrics over time
5. **Validate inputs** - Check feature validity before prediction
6. **Update models regularly** - Retrain with new data periodically

## 📚 Next Steps

1. ✅ Run pipeline to train models
2. ✅ Evaluate model performance
3. ✅ Integrate with backend API
4. ⬜ Add hyperparameter tuning (GridSearchCV)
5. ⬜ Implement cross-validation
6. ⬜ Add model explainability (SHAP)
7. ⬜ Setup monitoring and logging
8. ⬜ Deploy to production

## 🤝 Contributing

Feel free to improve this pipeline:
- Add more models
- Implement cross-validation
- Add hyperparameter optimization
- Improve class imbalance handling

## 📝 License

This ML pipeline is part of RuralCareAI project.

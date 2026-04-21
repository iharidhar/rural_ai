"""
Data preprocessing utilities
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.utils import class_weight

class DataPreprocessor:
    """Preprocess data for model training"""
    
    def __init__(self, data, target_col=None):
        self.data = data.copy()
        self.target_col = target_col or data.columns[0]
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        
        self.X = None
        self.y = None
        self.X_train = None
        self.X_test = None
        self.y_train = None
        self.y_test = None
    
    def separate_features_target(self):
        """Separate features and target variable"""
        print(f"\n🔀 Separating Features and Target")
        
        self.y = self.data[self.target_col]
        self.X = self.data.drop(columns=[self.target_col])
        
        print(f"   Features shape: {self.X.shape}")
        print(f"   Target shape: {self.y.shape}")
        print(f"   ✓ Separation complete")
        
        return self.X, self.y
    
    def encode_target(self):
        """Encode target variable to numeric values"""
        print(f"\n🔤 Encoding Target Variable")
        
        self.y = self.label_encoder.fit_transform(self.y)
        
        print(f"   Classes: {self.label_encoder.classes_}")
        print(f"   Encoded values: {np.unique(self.y)}")
        print(f"   ✓ Encoding complete")
        
        return self.y
    
    def scale_features(self, fit=True):
        """Scale features using StandardScaler"""
        print(f"\n📊 Scaling Features")
        
        if fit:
            self.X = self.scaler.fit_transform(self.X)
            self.X = pd.DataFrame(self.X, columns=self.data.columns[1:])
        else:
            self.X = self.scaler.transform(self.X)
            self.X = pd.DataFrame(self.X, columns=self.data.columns[1:])
        
        print(f"   Mean: {self.X.mean().mean():.4f}")
        print(f"   Std: {self.X.std().mean():.4f}")
        print(f"   ✓ Scaling complete")
        
        return self.X
    
    def split_data(self, train_size=0.8, test_size=0.2, random_state=42):
        """Split data into train and test sets"""
        print(f"\n✂️ Splitting Data")
        
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            self.X, self.y,
            train_size=train_size,
            test_size=test_size,
            random_state=random_state
        )
        
        print(f"   Train set: {self.X_train.shape[0]} samples")
        print(f"   Test set: {self.X_test.shape[0]} samples")
        print(f"   Feature count: {self.X_train.shape[1]}")
        
        # Show class distribution
        unique, counts = np.unique(self.y_train, return_counts=True)
        print(f"   Train class distribution:")
        for cls, count in zip(unique, counts):
            pct = (count / len(self.y_train)) * 100
            print(f"      Class {cls}: {count} ({pct:.1f}%)")
        
        print(f"   ✓ Split complete")
        
        return self.X_train, self.X_test, self.y_train, self.y_test
    
    def get_class_weights(self):
        """Calculate class weights for imbalanced data"""
        print(f"\n⚖️ Calculating Class Weights")
        
        weights = class_weight.compute_class_weight(
            'balanced',
            classes=np.unique(self.y_train),
            y=self.y_train
        )
        weight_dict = dict(enumerate(weights))
        
        print(f"   Class weights: {weight_dict}")
        
        return weight_dict
    
    def get_feature_names(self):
        """Get feature column names"""
        return self.X.columns.tolist()
    
    def preprocess_all(self, train_size=0.8, test_size=0.2, random_state=42):
        """Execute complete preprocessing pipeline"""
        print("\n" + "="*60)
        print("🔧 STARTING DATA PREPROCESSING PIPELINE")
        print("="*60)
        
        self.separate_features_target()
        self.encode_target()
        self.scale_features(fit=True)
        self.split_data(train_size, test_size, random_state)
        
        print(f"\n✅ Preprocessing complete!")
        print("="*60)
        
        return self.X_train, self.X_test, self.y_train, self.y_test
    
    def get_data(self):
        """Return processed data"""
        return {
            'X_train': self.X_train,
            'X_test': self.X_test,
            'y_train': self.y_train,
            'y_test': self.y_test,
            'label_encoder': self.label_encoder,
            'scaler': self.scaler
        }

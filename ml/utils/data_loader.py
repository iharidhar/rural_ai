"""
Data loading and exploration utilities
"""

import pandas as pd
import numpy as np
from pathlib import Path

class DataLoader:
    """Load and explore dataset"""
    
    def __init__(self, file_path):
        self.file_path = file_path
        self.data = None
    
    def load_data(self, nrows=None):
        """Load CSV data"""
        try:
            print(f"📂 Loading data from: {self.file_path}")
            self.data = pd.read_csv(self.file_path, nrows=nrows)
            print(f"✅ Data loaded successfully!")
            print(f"   Shape: {self.data.shape}")
            return self.data
        except FileNotFoundError:
            print(f"❌ Error: File not found - {self.file_path}")
            return None
        except Exception as e:
            print(f"❌ Error loading data: {str(e)}")
            return None
    
    def explore_data(self):
        """Explore dataset structure and statistics"""
        if self.data is None:
            print("❌ No data loaded. Call load_data() first.")
            return
        
        print("\n" + "="*60)
        print("📊 DATA EXPLORATION REPORT")
        print("="*60)
        
        print(f"\n🔍 Dataset Shape: {self.data.shape}")
        print(f"   Rows: {self.data.shape[0]}")
        print(f"   Columns: {self.data.shape[1]}")
        
        print(f"\n📋 Column Information:")
        print(f"   First column (Target): {self.data.columns[0]}")
        print(f"   Features: {self.data.columns[1:]}")
        
        print(f"\n🏷️  Target Variable ('{self.data.columns[0]}'):")
        print(self.data.iloc[:, 0].value_counts())
        
        print(f"\n📈 Data Types:")
        print(self.data.dtypes)
        
        print(f"\n❓ Missing Values:")
        missing = self.data.isnull().sum()
        if missing.sum() == 0:
            print("   ✅ No missing values found!")
        else:
            print(missing[missing > 0])
        
        print(f"\n📊 Feature Statistics:")
        print(self.data.describe())
        
        print("\n" + "="*60)
    
    def get_data(self):
        """Return loaded data"""
        return self.data
    
    def get_sample(self, n=5):
        """Get sample records"""
        if self.data is None:
            print("❌ No data loaded.")
            return None
        return self.data.head(n)

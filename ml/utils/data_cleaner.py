"""
Data cleaning utilities
"""

import pandas as pd
import numpy as np

class DataCleaner:
    """Clean and preprocess dataset"""
    
    def __init__(self, data):
        self.data = data.copy()
        self.original_data = data.copy()
        self.cleaning_report = {}
    
    def check_missing_values(self):
        """Identify missing values"""
        missing = self.data.isnull().sum()
        missing_info = {
            'total_missing': missing.sum(),
            'columns_with_missing': missing[missing > 0].to_dict(),
            'missing_percentage': (missing / len(self.data) * 100).to_dict()
        }
        self.cleaning_report['missing_values'] = missing_info
        return missing_info
    
    def handle_missing_values(self, strategy='drop'):
        """
        Handle missing values
        strategy: 'drop' or 'fill'
        """
        print(f"\n🧹 Handling Missing Values (strategy: {strategy})")
        
        missing_before = self.data.isnull().sum().sum()
        
        if strategy == 'drop':
            self.data = self.data.dropna()
        elif strategy == 'fill':
            # Fill with mode for categorical, mean for numerical
            for col in self.data.columns:
                if self.data[col].isnull().sum() > 0:
                    if self.data[col].dtype == 'object':
                        self.data[col].fillna(self.data[col].mode()[0], inplace=True)
                    else:
                        self.data[col].fillna(self.data[col].mean(), inplace=True)
        
        missing_after = self.data.isnull().sum().sum()
        print(f"   Before: {missing_before} missing values")
        print(f"   After: {missing_after} missing values")
        self.cleaning_report['missing_handled'] = True
        
        return self.data
    
    def remove_duplicates(self):
        """Remove duplicate rows"""
        print(f"\n🔄 Removing Duplicates")
        before = len(self.data)
        self.data = self.data.drop_duplicates()
        after = len(self.data)
        removed = before - after
        print(f"   Removed: {removed} duplicate rows")
        print(f"   Remaining: {after} rows")
        self.cleaning_report['duplicates_removed'] = removed
        return self.data
    
    def remove_outliers(self, column, method='iqr', threshold=3):
        """
        Remove outliers from numeric columns
        method: 'iqr' (Interquartile Range) or 'zscore'
        """
        print(f"\n📉 Removing Outliers from '{column}'")
        before = len(self.data)
        
        if method == 'iqr':
            Q1 = self.data[column].quantile(0.25)
            Q3 = self.data[column].quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            self.data = self.data[(self.data[column] >= lower_bound) & (self.data[column] <= upper_bound)]
        
        elif method == 'zscore':
            from scipy import stats
            z_scores = np.abs(stats.zscore(self.data[column].dropna()))
            self.data = self.data[z_scores < threshold]
        
        after = len(self.data)
        removed = before - after
        print(f"   Removed: {removed} outliers")
        print(f"   Remaining: {after} rows")
        
        return self.data
    
    def handle_inconsistencies(self):
        """Handle data inconsistencies"""
        print(f"\n✓ Checking for Data Inconsistencies")
        
        # Remove rows with all zeros in features (except target)
        target_col = self.data.columns[0]
        feature_cols = self.data.columns[1:]
        
        before = len(self.data)
        # Keep rows where at least one feature is present
        self.data = self.data[~(self.data[feature_cols].sum(axis=1) == 0)]
        after = len(self.data)
        
        if before > after:
            print(f"   Removed {before - after} rows with no features")
        
        self.cleaning_report['inconsistencies_handled'] = True
        return self.data
    
    def standardize_column_names(self):
        """Standardize column names"""
        print(f"\n📝 Standardizing Column Names")
        self.data.columns = self.data.columns.str.lower().str.strip().str.replace(' ', '_')
        print(f"   ✓ Column names standardized")
        return self.data
    
    def validate_data_types(self):
        """Validate and fix data types"""
        print(f"\n🔍 Validating Data Types")
        
        # First column should be target (string)
        target_col = self.data.columns[0]
        self.data[target_col] = self.data[target_col].astype(str)
        
        # Other columns should be numeric (0 or 1)
        for col in self.data.columns[1:]:
            if self.data[col].dtype != 'int':
                self.data[col] = pd.to_numeric(self.data[col], errors='coerce')
        
        print(f"   ✓ Data types validated")
        return self.data
    
    def filter_rare_classes(self, min_samples=10):
        """Remove classes (diseases) with fewer than min_samples"""
        print(f"\n🔍 Filtering Rare Classes (min_samples={min_samples})")
        
        target_col = self.data.columns[0]
        class_counts = self.data[target_col].value_counts()
        rare_classes = class_counts[class_counts < min_samples].index.tolist()
        
        before = len(self.data)
        self.data = self.data[~self.data[target_col].isin(rare_classes)]
        after = len(self.data)
        
        print(f"   Removed {len(rare_classes)} rare classes")
        print(f"   Removed {before - after} samples")
        print(f"   Final dataset: {after} rows with {len(self.data[target_col].unique())} classes")
        
        self.cleaning_report['rare_classes_filtered'] = len(rare_classes)
        return self.data
    
    def clean_all(self):
        """Execute complete cleaning pipeline"""
        print("\n" + "="*60)
        print("🧹 STARTING DATA CLEANING PIPELINE")
        print("="*60)
        
        print(f"Initial shape: {self.data.shape}")
        
        # Execute all cleaning steps
        self.check_missing_values()
        self.handle_missing_values(strategy='fill')
        self.remove_duplicates()
        self.standardize_column_names()
        self.validate_data_types()
        self.handle_inconsistencies()
        self.filter_rare_classes(min_samples=10)  # Remove diseases with < 10 samples
        
        print(f"\n✅ Final shape: {self.data.shape}")
        print("="*60)
        
        return self.data
    
    def get_cleaned_data(self):
        """Return cleaned data"""
        return self.data
    
    def get_report(self):
        """Return cleaning report"""
        return self.cleaning_report

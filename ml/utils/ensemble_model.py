"""
Ensemble model creation and training
"""

import numpy as np
from sklearn.ensemble import VotingClassifier, StackingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

class EnsembleModel:
    """Create ensemble models combining XGBoost, SVM, and Random Forest"""
    
    def __init__(self, xgb_model, svm_model, rf_model):
        self.xgb_model = xgb_model
        self.svm_model = svm_model
        self.rf_model = rf_model
        
        self.voting_clf = None
        self.stacking_clf = None
    
    def create_voting_ensemble(self, voting='soft', X_train=None, y_train=None):
        """
        Create voting classifier ensemble
        voting: 'hard' (majority vote) or 'soft' (average probabilities)
        """
        print(f"\n🗳️ Creating Voting Ensemble ({voting} voting)")
        print("-" * 50)
        
        self.voting_clf = VotingClassifier(
            estimators=[
                ('xgboost', self.xgb_model),
                ('svm', self.svm_model),
                ('rf', self.rf_model)
            ],
            voting=voting
        )
        
        # Fit if training data provided
        if X_train is not None and y_train is not None:
            self.voting_clf.fit(X_train, y_train)
            print(f"   ✅ Voting ensemble created and fitted")
        else:
            print(f"   ✅ Voting ensemble created (not fitted - use fit method before predict)")
        
        print(f"   Estimators: XGBoost, SVM, Random Forest")
        print(f"   Voting method: {voting}")
        
        return self.voting_clf
    
    def fit_voting_ensemble(self, X_train, y_train):
        """Fit voting ensemble on training data"""
        if self.voting_clf is None:
            print("❌ Voting ensemble not created yet")
            return
        
        self.voting_clf.fit(X_train, y_train)
    
    def create_stacking_ensemble(self, final_estimator=None, X_train=None, y_train=None):
        """
        Create stacking classifier ensemble
        Uses a meta-learner to combine predictions
        """
        print(f"\n🏗️ Creating Stacking Ensemble")
        print("-" * 50)
        
        if final_estimator is None:
            final_estimator = LogisticRegression(random_state=42, max_iter=1000)
        
        self.stacking_clf = StackingClassifier(
            estimators=[
                ('xgboost', self.xgb_model),
                ('svm', self.svm_model),
                ('rf', self.rf_model)
            ],
            final_estimator=final_estimator,
            cv=None  # Use pre-trained models, no retraining
        )
        
        # Fit if training data provided
        if X_train is not None and y_train is not None:
            self.stacking_clf.fit(X_train, y_train)
            print(f"   ✅ Stacking ensemble created and fitted")
        else:
            print(f"   ✅ Stacking ensemble created (not fitted - use fit method before predict)")
        
        print(f"   Base estimators: XGBoost, SVM, Random Forest")
        print(f"   Meta-learner: LogisticRegression")
        
        return self.stacking_clf
    
    def fit_stacking_ensemble(self, X_train, y_train):
        """Fit stacking ensemble on training data"""
        if self.stacking_clf is None:
            print("❌ Stacking ensemble not created yet")
            return
        
        self.stacking_clf.fit(X_train, y_train)
    
    def evaluate_voting_ensemble(self, X_test, y_test):
        """Evaluate voting ensemble"""
        if self.voting_clf is None:
            print("❌ Voting ensemble not created yet")
            return None
        
        print(f"\n📊 Evaluating Voting Ensemble")
        print("-" * 50)
        
        y_pred = self.voting_clf.predict(X_test)
        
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
        
        print(f"   Accuracy:  {accuracy:.4f}")
        print(f"   Precision: {precision:.4f}")
        print(f"   Recall:    {recall:.4f}")
        print(f"   F1-Score:  {f1:.4f}")
        
        return metrics
    
    def evaluate_stacking_ensemble(self, X_test, y_test):
        """Evaluate stacking ensemble"""
        if self.stacking_clf is None:
            print("❌ Stacking ensemble not created yet")
            return None
        
        print(f"\n📊 Evaluating Stacking Ensemble")
        print("-" * 50)
        
        y_pred = self.stacking_clf.predict(X_test)
        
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
        
        print(f"   Accuracy:  {accuracy:.4f}")
        print(f"   Precision: {precision:.4f}")
        print(f"   Recall:    {recall:.4f}")
        print(f"   F1-Score:  {f1:.4f}")
        
        return metrics
    
    def get_voting_ensemble(self):
        """Get voting ensemble model"""
        return self.voting_clf
    
    def get_stacking_ensemble(self):
        """Get stacking ensemble model"""
        return self.stacking_clf

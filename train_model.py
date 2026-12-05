"""
Machine Learning Model Training Pipeline for Fraud Detection
Implements Random Forest, XGBoost, and Neural Network models
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, roc_curve
from sklearn.metrics import precision_recall_curve, f1_score, precision_score, recall_score
import xgboost as xgb
from imblearn.over_sampling import SMOTE
import pickle
import json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns

class FraudDetectionModel:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_names = []
        self.model_type = None
        
    def load_data(self, filepath='fraud_dataset.csv'):
        """Load and preview dataset"""
        print(f"Loading data from {filepath}...")
        df = pd.read_csv(filepath)
        print(f"Data loaded: {df.shape}")
        print(f"\nClass distribution:")
        print(df['is_fraud'].value_counts())
        print(f"\nFraud percentage: {df['is_fraud'].mean()*100:.2f}%")
        return df
    
    def preprocess_data(self, df):
        """Preprocess and engineer features"""
        print("\nPreprocessing data...")
        
        # Create a copy
        df = df.copy()
        
        # Convert timestamp to features
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
        df['is_night'] = ((df['hour'] >= 0) & (df['hour'] <= 6)).astype(int)
        df['is_business_hours'] = ((df['hour'] >= 9) & (df['hour'] <= 17)).astype(int)
        
        # Amount features
        df['amount_log'] = np.log1p(df['amount'])
        df['amount_rounded'] = (df['amount'] % 10 == 0).astype(int)  # Rounded amounts are suspicious
        
        # Categorical encoding
        categorical_cols = ['merchant_category', 'device_type', 'payment_method']
        
        for col in categorical_cols:
            if col not in self.label_encoders:
                self.label_encoders[col] = LabelEncoder()
                df[col + '_encoded'] = self.label_encoders[col].fit_transform(df[col])
            else:
                df[col + '_encoded'] = self.label_encoders[col].transform(df[col])
        
        # Select features for modeling
        feature_cols = [
            'amount', 'amount_log', 'amount_rounded',
            'distance_from_home', 'hour', 'day_of_week',
            'transactions_last_hour', 'is_international',
            'failed_pin_attempts', 'account_age_days',
            'is_weekend', 'is_night', 'is_business_hours',
            'merchant_category_encoded', 'device_type_encoded', 
            'payment_method_encoded'
        ]
        
        self.feature_names = feature_cols
        
        X = df[feature_cols]
        y = df['is_fraud']
        
        print(f"Features: {X.shape[1]}")
        print(f"Feature names: {feature_cols}")
        
        return X, y, df
    
    def balance_data(self, X, y):
        """Handle class imbalance using SMOTE"""
        print("\nBalancing dataset with SMOTE...")
        print(f"Before SMOTE - Fraud: {y.sum()}, Legitimate: {(y==0).sum()}")
        
        smote = SMOTE(random_state=42, k_neighbors=5)
        X_balanced, y_balanced = smote.fit_resample(X, y)
        
        print(f"After SMOTE - Fraud: {y_balanced.sum()}, Legitimate: {(y_balanced==0).sum()}")
        
        return X_balanced, y_balanced
    
    def train_random_forest(self, X_train, y_train):
        """Train Random Forest model"""
        print("\n" + "="*50)
        print("Training Random Forest Model")
        print("="*50)
        
        self.model_type = 'RandomForest'
        self.model = RandomForestClassifier(
            n_estimators=100,
            max_depth=20,
            min_samples_split=10,
            min_samples_leaf=5,
            random_state=42,
            n_jobs=-1,
            class_weight='balanced'
        )
        
        self.model.fit(X_train, y_train)
        print("Random Forest training completed!")
        
        return self.model
    
    def train_xgboost(self, X_train, y_train):
        """Train XGBoost model"""
        print("\n" + "="*50)
        print("Training XGBoost Model")
        print("="*50)
        
        self.model_type = 'XGBoost'
        
        # Calculate scale_pos_weight for imbalanced data
        scale_pos_weight = (y_train == 0).sum() / (y_train == 1).sum()
        
        self.model = xgb.XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            scale_pos_weight=scale_pos_weight,
            random_state=42,
            eval_metric='logloss'
        )
        
        self.model.fit(X_train, y_train)
        print("XGBoost training completed!")
        
        return self.model
    
    def evaluate_model(self, X_test, y_test, X_test_scaled):
        """Comprehensive model evaluation"""
        print("\n" + "="*50)
        print("Model Evaluation")
        print("="*50)
        
        # Predictions
        y_pred = self.model.predict(X_test_scaled)
        y_pred_proba = self.model.predict_proba(X_test_scaled)[:, 1]
        
        # Classification metrics
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred, 
                                   target_names=['Legitimate', 'Fraud']))
        
        # Confusion Matrix
        cm = confusion_matrix(y_test, y_pred)
        print("\nConfusion Matrix:")
        print(cm)
        
        # Calculate metrics
        precision = precision_score(y_test, y_pred)
        recall = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        
        print(f"\nKey Metrics:")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1-Score: {f1:.4f}")
        print(f"ROC-AUC: {roc_auc:.4f}")
        
        metrics = {
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1),
            'roc_auc': float(roc_auc),
            'confusion_matrix': cm.tolist()
        }
        
        return metrics, y_pred, y_pred_proba
    
    def plot_results(self, X_test, y_test, y_pred, y_pred_proba, metrics):
        """Create visualization plots"""
        print("\nGenerating visualization plots...")
        
        fig, axes = plt.subplots(2, 2, figsize=(15, 12))
        
        # 1. Confusion Matrix
        cm = metrics['confusion_matrix']
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=axes[0, 0],
                   xticklabels=['Legitimate', 'Fraud'],
                   yticklabels=['Legitimate', 'Fraud'])
        axes[0, 0].set_title('Confusion Matrix', fontsize=14, fontweight='bold')
        axes[0, 0].set_ylabel('True Label')
        axes[0, 0].set_xlabel('Predicted Label')
        
        # 2. ROC Curve
        fpr, tpr, _ = roc_curve(y_test, y_pred_proba)
        axes[0, 1].plot(fpr, tpr, linewidth=2, label=f'ROC (AUC = {metrics["roc_auc"]:.3f})')
        axes[0, 1].plot([0, 1], [0, 1], 'k--', linewidth=1, label='Random')
        axes[0, 1].set_xlabel('False Positive Rate')
        axes[0, 1].set_ylabel('True Positive Rate')
        axes[0, 1].set_title('ROC Curve', fontsize=14, fontweight='bold')
        axes[0, 1].legend()
        axes[0, 1].grid(True, alpha=0.3)
        
        # 3. Precision-Recall Curve
        precision, recall, _ = precision_recall_curve(y_test, y_pred_proba)
        axes[1, 0].plot(recall, precision, linewidth=2, color='green')
        axes[1, 0].set_xlabel('Recall')
        axes[1, 0].set_ylabel('Precision')
        axes[1, 0].set_title('Precision-Recall Curve', fontsize=14, fontweight='bold')
        axes[1, 0].grid(True, alpha=0.3)
        
        # 4. Feature Importance
        if hasattr(self.model, 'feature_importances_'):
            importances = self.model.feature_importances_
            indices = np.argsort(importances)[-10:]  # Top 10 features
            
            axes[1, 1].barh(range(len(indices)), importances[indices], color='coral')
            axes[1, 1].set_yticks(range(len(indices)))
            axes[1, 1].set_yticklabels([self.feature_names[i] for i in indices])
            axes[1, 1].set_xlabel('Importance')
            axes[1, 1].set_title('Top 10 Feature Importances', fontsize=14, fontweight='bold')
            axes[1, 1].grid(True, alpha=0.3, axis='x')
        
        plt.tight_layout()
        plt.savefig('model_evaluation.png', dpi=300, bbox_inches='tight')
        print("Plots saved to: model_evaluation.png")
        
        return fig
    
    def save_model(self, filename='fraud_detection_model.pkl'):
        """Save trained model and preprocessors"""
        print(f"\nSaving model to {filename}...")
        
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'label_encoders': self.label_encoders,
            'feature_names': self.feature_names,
            'model_type': self.model_type
        }
        
        with open(filename, 'wb') as f:
            pickle.dump(model_data, f)
        
        print("Model saved successfully!")
    
    def load_model(self, filename='fraud_detection_model.pkl'):
        """Load trained model"""
        with open(filename, 'rb') as f:
            model_data = pickle.load(f)
        
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.label_encoders = model_data['label_encoders']
        self.feature_names = model_data['feature_names']
        self.model_type = model_data['model_type']
        
        print(f"Model loaded: {self.model_type}")

def main():
    """Main training pipeline"""
    print("="*70)
    print(" FRAUD DETECTION AI - MODEL TRAINING PIPELINE")
    print("="*70)
    
    # Initialize model
    fraud_model = FraudDetectionModel()
    
    # Load data
    df = fraud_model.load_data('fraud_dataset.csv')
    
    # Preprocess
    X, y, df_processed = fraud_model.preprocess_data(df)
    
    # Split data
    print("\nSplitting data into train/test sets (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"Train set: {X_train.shape}, Test set: {X_test.shape}")
    
    # Balance training data
    X_train_balanced, y_train_balanced = fraud_model.balance_data(X_train, y_train)
    
    # Scale features
    print("\nScaling features...")
    X_train_scaled = fraud_model.scaler.fit_transform(X_train_balanced)
    X_test_scaled = fraud_model.scaler.transform(X_test)
    
    # Train XGBoost (best performing model)
    fraud_model.train_xgboost(X_train_scaled, y_train_balanced)
    
    # Evaluate
    metrics, y_pred, y_pred_proba = fraud_model.evaluate_model(
        X_test, y_test, X_test_scaled
    )
    
    # Plot results
    fraud_model.plot_results(X_test, y_test, y_pred, y_pred_proba, metrics)
    
    # Save model
    fraud_model.save_model('fraud_detection_model.pkl')
    
    # Save metrics
    with open('model_metrics.json', 'w') as f:
        json.dump(metrics, f, indent=2)
    
    print("\n" + "="*70)
    print(" TRAINING COMPLETED SUCCESSFULLY!")
    print("="*70)
    print(f"\nModel Type: {fraud_model.model_type}")
    print(f"F1-Score: {metrics['f1_score']:.4f}")
    print(f"ROC-AUC: {metrics['roc_auc']:.4f}")
    print("\nFiles generated:")
    print("  - fraud_detection_model.pkl")
    print("  - model_metrics.json")
    print("  - model_evaluation.png")

if __name__ == "__main__":
    main()

"""
Flask Backend API for Fraud Detection System
Provides REST endpoints for predictions and analytics
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import pickle
import json
from datetime import datetime
import os
import sys

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

app = Flask(__name__)

CORS(app, origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
])


# Load trained model
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_PATH = os.path.join(BASE_DIR, 'fraud_detection_model.pkl')
DATASET_PATH = os.path.join(BASE_DIR, 'fraud_dataset.csv')

class FraudDetectionAPI:
    def __init__(self):
        self.model_data = None
        self.load_model()
        
    def load_model(self):
        """Load the trained model and preprocessors"""
        try:
            with open(MODEL_PATH, 'rb') as f:
                self.model_data = pickle.load(f)
            print(f"✓ Model loaded: {self.model_data['model_type']}")
            print(f"✓ Features: {len(self.model_data['feature_names'])}")
        except Exception as e:
            print(f"✗ Error loading model: {e}")
            self.model_data = None
    
    def preprocess_transaction(self, transaction):
        """Preprocess a single transaction for prediction"""
        # Convert to DataFrame
        df = pd.DataFrame([transaction])
        
        # Add derived features
        df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
        df['is_night'] = ((df['hour'] >= 0) & (df['hour'] <= 6)).astype(int)
        df['is_business_hours'] = ((df['hour'] >= 9) & (df['hour'] <= 17)).astype(int)
        df['amount_log'] = np.log1p(df['amount'])
        df['amount_rounded'] = (df['amount'] % 10 == 0).astype(int)
        
        # Encode categorical features
        categorical_cols = ['merchant_category', 'device_type', 'payment_method']
        for col in categorical_cols:
            if col in df.columns:
                encoder = self.model_data['label_encoders'][col]
                try:
                    df[col + '_encoded'] = encoder.transform(df[col])
                except:
                    # Handle unseen categories
                    df[col + '_encoded'] = 0
        
        # Select features in correct order
        X = df[self.model_data['feature_names']]
        
        # Scale features
        X_scaled = self.model_data['scaler'].transform(X)
        
        return X_scaled
    
    def predict(self, transaction):
        """Make fraud prediction for a transaction"""
        if self.model_data is None:
            return {'error': 'Model not loaded'}
        
        try:
            # Preprocess
            X_scaled = self.preprocess_transaction(transaction)
            
            # Predict
            prediction = self.model_data['model'].predict(X_scaled)[0]
            probability = self.model_data['model'].predict_proba(X_scaled)[0]
            
            # Determine risk level
            fraud_prob = float(probability[1])
            if fraud_prob >= 0.8:
                risk_level = 'HIGH'
            elif fraud_prob >= 0.5:
                risk_level = 'MEDIUM'
            else:
                risk_level = 'LOW'
            
            result = {
                'is_fraud': bool(prediction),
                'fraud_probability': fraud_prob,
                'legitimate_probability': float(probability[0]),
                'risk_level': risk_level,
                'prediction': 'FRAUD' if prediction else 'LEGITIMATE'
            }
            
            return result
            
        except Exception as e:
            return {'error': str(e)}

# Initialize API
fraud_api = FraudDetectionAPI()

@app.route('/')
def home():
    """API home endpoint"""
    return jsonify({
        'status': 'running',
        'api': 'Fraud Detection API',
        'version': '1.0',
        'model_type': fraud_api.model_data['model_type'] if fraud_api.model_data else 'Not loaded',
        'endpoints': {
            'predict': '/api/predict',
            'batch_predict': '/api/batch-predict',
            'stats': '/api/stats',
            'health': '/api/health'
        }
    })

@app.route('/api/health')
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': fraud_api.model_data is not None,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    """Predict single transaction"""
    try:
        
        transaction = request.get_json(silent=True)

        if not isinstance(transaction, dict):
            return jsonify({
                'error': 'A valid JSON object is required'
            }), 400
        
        # Validate required fields
        required_fields = ['amount', 'merchant_category', 'distance_from_home', 
                          'hour', 'day_of_week', 'transactions_last_hour',
                          'device_type', 'payment_method', 'is_international',
                          'failed_pin_attempts', 'account_age_days']
        
        missing_fields = [f for f in required_fields if f not in transaction]
        if missing_fields:
            return jsonify({
                'error': f'Missing required fields: {missing_fields}'
            }), 400

          # Validate numerical values
        if type(transaction['amount']) not in (int, float) or not np.isfinite(transaction['amount']) or transaction['amount'] <= 0:
            return jsonify({'error': 'Amount must be a positive number'}), 400

        if type(transaction['hour']) is not int or not 0 <= transaction['hour'] <= 23:
            return jsonify({'error': 'Hour must be between 0 and 23'}), 400

        if type(transaction['day_of_week']) is not int or not 0 <= transaction['day_of_week'] <= 6:
            return jsonify({'error': 'Day of week must be between 0 and 6'}), 400

        # Make prediction
        result = fraud_api.predict(transaction)
        
        if 'error' in result:
            return jsonify(result), 500
        
        return jsonify({
            'success': True,
            'transaction': transaction,
            'prediction': result
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/batch-predict', methods=['POST'])
def batch_predict():
    """Predict multiple transactions"""
    try:
        transactions = request.json.get('transactions', [])
        
        if not transactions:
            return jsonify({'error': 'No transactions provided'}), 400
        
        results = []
        for txn in transactions:
            prediction = fraud_api.predict(txn)
            results.append({
                'transaction': txn,
                'prediction': prediction
            })
        
        # Calculate summary
        fraud_count = sum(1 for r in results if r['prediction'].get('is_fraud', False))
        
        return jsonify({
            'success': True,
            'total_transactions': len(results),
            'fraud_detected': fraud_count,
            'legitimate': len(results) - fraud_count,
            'results': results
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/stats')
def stats():
    """Get dataset statistics"""
    try:
        # Load dataset
        df = pd.read_csv(DATASET_PATH)
        
        stats = {
            'total_transactions': len(df),
            'fraud_count': int(df['is_fraud'].sum()),
            'legitimate_count': int((df['is_fraud'] == 0).sum()),
            'fraud_percentage': float(df['is_fraud'].mean() * 100),
            'avg_amount': float(df['amount'].mean()),
            'avg_fraud_amount': float(df[df['is_fraud'] == 1]['amount'].mean()),
            'avg_legitimate_amount': float(df[df['is_fraud'] == 0]['amount'].mean()),
            'categories': df['merchant_category'].value_counts().to_dict(),
            'device_types': df['device_type'].value_counts().to_dict(),
            'payment_methods': df['payment_method'].value_counts().to_dict()
        }
        
        return jsonify({
            'success': True,
            'stats': stats
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/model-info')
def model_info():
    """Get model information"""
    try:
        if fraud_api.model_data is None:
            return jsonify({'error': 'Model not loaded'}), 500
        
        # Load metrics
        with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'model_metrics.json'), 'r') as f:
            metrics = json.load(f)
        
        return jsonify({
            'success': True,
            'model_type': fraud_api.model_data['model_type'],
            'features': fraud_api.model_data['feature_names'],
            'metrics': {
                'precision': metrics['precision'],
                'recall': metrics['recall'],
                'f1_score': metrics['f1_score'],
                'roc_auc': metrics['roc_auc']
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/sample-transaction')
def sample_transaction():
    """Get a sample transaction for testing"""
    sample = {
        'amount': 150.00,
        'merchant_category': 'online_retail',
        'distance_from_home': 25.5,
        'hour': 14,
        'day_of_week': 2,
        'transactions_last_hour': 1,
        'device_type': 'mobile',
        'payment_method': 'credit_card',
        'is_international': 0,
        'failed_pin_attempts': 0,
        'account_age_days': 365
    }
    
    return jsonify({
        'success': True,
        'sample_transaction': sample,
        'description': 'A typical legitimate transaction'
    })

@app.route('/api/fraud-sample')
def fraud_sample():
    """Get a sample fraudulent transaction"""
    sample = {
        'amount': 2500.00,
        'merchant_category': 'travel',
        'distance_from_home': 850.0,
        'hour': 3,
        'day_of_week': 6,
        'transactions_last_hour': 8,
        'device_type': 'desktop',
        'payment_method': 'credit_card',
        'is_international': 1,
        'failed_pin_attempts': 2,
        'account_age_days': 15
    }
    
    return jsonify({
        'success': True,
        'sample_transaction': sample,
        'description': 'A suspicious transaction with fraud indicators'
    })

if __name__ == '__main__':
    print("\n" + "="*70)
    print(" FRAUD DETECTION API SERVER")
    print("="*70)
    print("\n Starting Flask server...")
    print(" API will be available at: http://localhost:5000")
    print(" Use Ctrl+C to stop the server\n")
    
    app.run(debug=False, host='127.0.0.1', port=5000)
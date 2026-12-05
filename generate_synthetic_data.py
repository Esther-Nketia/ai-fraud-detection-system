"""
Generate synthetic fraud detection dataset
Simulates credit card transactions with fraud patterns
"""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

np.random.seed(42)

def generate_fraud_dataset(n_samples=10000):
    """Generate synthetic transaction dataset"""
    
    # Generate transaction IDs
    transaction_ids = [f"TXN{str(i).zfill(8)}" for i in range(n_samples)]
    
    # Generate timestamps (last 30 days)
    base_time = datetime.now() - timedelta(days=30)
    timestamps = [base_time + timedelta(seconds=np.random.randint(0, 30*24*3600)) 
                  for _ in range(n_samples)]
    
    # Generate legitimate transactions (90%)
    n_legitimate = int(n_samples * 0.90)
    n_fraud = n_samples - n_legitimate
    
    # Legitimate transactions
    legitimate_amounts = np.random.lognormal(mean=4.5, sigma=1.2, size=n_legitimate)
    legitimate_amounts = np.clip(legitimate_amounts, 5, 5000)
    
    # Fraud transactions (typically higher amounts or unusual patterns)
    fraud_amounts = np.concatenate([
        np.random.lognormal(mean=6.5, sigma=1.5, size=n_fraud//2),  # High value fraud
        np.random.uniform(1, 50, size=n_fraud - n_fraud//2)  # Low value fraud (testing)
    ])
    fraud_amounts = np.clip(fraud_amounts, 1, 10000)
    
    amounts = np.concatenate([legitimate_amounts, fraud_amounts])
    
    # Generate merchant categories
    merchant_categories = ['grocery', 'restaurant', 'gas_station', 'online_retail', 
                          'entertainment', 'travel', 'healthcare', 'utilities']
    
    categories = []
    for i in range(n_samples):
        if i < n_legitimate:
            # Legitimate - normal distribution
            categories.append(np.random.choice(merchant_categories, p=[0.25, 0.20, 0.15, 0.15, 0.10, 0.05, 0.05, 0.05]))
        else:
            # Fraud - prefer online_retail and travel
            categories.append(np.random.choice(merchant_categories, p=[0.05, 0.05, 0.05, 0.40, 0.05, 0.30, 0.05, 0.05]))
    
    # Generate locations (distance from home in km)
    legitimate_distance = np.random.exponential(scale=20, size=n_legitimate)
    fraud_distance = np.random.exponential(scale=500, size=n_fraud)  # Much farther
    distances = np.concatenate([legitimate_distance, fraud_distance])
    distances = np.clip(distances, 0, 5000)
    
    # Time features
    hours = [ts.hour for ts in timestamps]
    days = [ts.weekday() for ts in timestamps]
    
    # Transaction frequency (transactions in last hour)
    legitimate_freq = np.random.poisson(lam=1, size=n_legitimate)
    fraud_freq = np.random.poisson(lam=5, size=n_fraud)  # Multiple rapid transactions
    frequencies = np.concatenate([legitimate_freq, fraud_freq])
    
    # Device type
    device_types = ['mobile', 'desktop', 'tablet']
    devices = []
    for i in range(n_samples):
        if i < n_legitimate:
            devices.append(np.random.choice(device_types, p=[0.6, 0.3, 0.1]))
        else:
            devices.append(np.random.choice(device_types, p=[0.3, 0.6, 0.1]))  # Fraud prefers desktop
    
    # Payment method
    payment_methods = ['credit_card', 'debit_card', 'digital_wallet']
    payments = []
    for i in range(n_samples):
        if i < n_legitimate:
            payments.append(np.random.choice(payment_methods, p=[0.5, 0.3, 0.2]))
        else:
            payments.append(np.random.choice(payment_methods, p=[0.7, 0.2, 0.1]))  # Fraud prefers credit cards
    
    # Is international
    legitimate_intl = np.random.choice([0, 1], size=n_legitimate, p=[0.95, 0.05])
    fraud_intl = np.random.choice([0, 1], size=n_fraud, p=[0.6, 0.4])  # More international fraud
    is_international = np.concatenate([legitimate_intl, fraud_intl])
    
    # Failed PIN attempts
    legitimate_pin_fails = np.random.choice([0, 1, 2], size=n_legitimate, p=[0.9, 0.08, 0.02])
    fraud_pin_fails = np.random.choice([0, 1, 2, 3], size=n_fraud, p=[0.3, 0.3, 0.2, 0.2])
    pin_fails = np.concatenate([legitimate_pin_fails, fraud_pin_fails])
    
    # Account age (days)
    legitimate_age = np.random.lognormal(mean=5.5, sigma=1, size=n_legitimate)
    fraud_age = np.random.lognormal(mean=3, sigma=1.5, size=n_fraud)  # Newer accounts
    account_age = np.concatenate([legitimate_age, fraud_age])
    account_age = np.clip(account_age, 1, 3650)
    
    # Labels
    labels = np.concatenate([np.zeros(n_legitimate), np.ones(n_fraud)])
    
    # Create DataFrame
    df = pd.DataFrame({
        'transaction_id': transaction_ids,
        'timestamp': timestamps,
        'amount': amounts,
        'merchant_category': categories,
        'distance_from_home': distances,
        'hour': hours,
        'day_of_week': days,
        'transactions_last_hour': frequencies,
        'device_type': devices,
        'payment_method': payments,
        'is_international': is_international,
        'failed_pin_attempts': pin_fails,
        'account_age_days': account_age,
        'is_fraud': labels
    })
    
    # Shuffle the dataset
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    
    return df

if __name__ == "__main__":
    print("Generating synthetic fraud detection dataset...")
    df = generate_fraud_dataset(n_samples=10000)
    
    # Save to CSV
    df.to_csv('fraud_dataset.csv', index=False)
    
    print(f"\nDataset generated successfully!")
    print(f"Total transactions: {len(df)}")
    print(f"Fraud transactions: {df['is_fraud'].sum()} ({df['is_fraud'].mean()*100:.2f}%)")
    print(f"Legitimate transactions: {(~df['is_fraud'].astype(bool)).sum()} ({(1-df['is_fraud'].mean())*100:.2f}%)")
    print(f"\nDataset saved to: fraud_dataset.csv")
    print(f"\nFirst few rows:")
    print(df.head())
    print(f"\nDataset info:")
    print(df.info())

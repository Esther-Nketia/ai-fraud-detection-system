import { AlertTriangle, CheckCircle, Shield, TrendingUp } from 'lucide-react'

function PredictionResult({ prediction }) {
  if (!prediction || !prediction.prediction) {
    return <div className="error">No prediction data available</div>
  }

  const { transaction, prediction: result } = prediction
  const isFraud = result.is_fraud
  const fraudProb = (result.fraud_probability * 100).toFixed(2)
  const legitProb = (result.legitimate_probability * 100).toFixed(2)

  const getRiskColor = (level) => {
    switch(level) {
      case 'HIGH': return 'red'
      case 'MEDIUM': return 'orange'
      case 'LOW': return 'green'
      default: return 'gray'
    }
  }

  return (
    <div className="prediction-result">
      <div className={`result-header ${isFraud ? 'fraud' : 'legitimate'}`}>
        <div className="result-icon">
          {isFraud ? (
            <AlertTriangle size={48} />
          ) : (
            <CheckCircle size={48} />
          )}
        </div>
        <div className="result-title">
          <h2>{isFraud ? 'FRAUD DETECTED' : 'LEGITIMATE TRANSACTION'}</h2>
          <p className="result-subtitle">
            {isFraud 
              ? 'This transaction shows suspicious patterns' 
              : 'This transaction appears to be safe'}
          </p>
        </div>
      </div>

      <div className="prediction-details">
        <div className="detail-card">
          <div className="detail-header">
            <Shield size={24} />
            <h3>Fraud Probability</h3>
          </div>
          <div className="probability-bar">
            <div 
              className="probability-fill fraud"
              style={{ width: `${fraudProb}%` }}
            />
          </div>
          <p className="probability-text">{fraudProb}%</p>
        </div>

        <div className="detail-card">
          <div className="detail-header">
            <CheckCircle size={24} />
            <h3>Legitimate Probability</h3>
          </div>
          <div className="probability-bar">
            <div 
              className="probability-fill legitimate"
              style={{ width: `${legitProb}%` }}
            />
          </div>
          <p className="probability-text">{legitProb}%</p>
        </div>

        <div className={`detail-card risk-level ${getRiskColor(result.risk_level)}`}>
          <div className="detail-header">
            <TrendingUp size={24} />
            <h3>Risk Level</h3>
          </div>
          <p className="risk-badge">{result.risk_level}</p>
        </div>
      </div>

      <div className="transaction-details">
        <h3>Transaction Details</h3>
        <div className="details-grid">
          <div className="detail-item">
            <span className="label">Amount:</span>
            <span className="value">${transaction.amount.toFixed(2)}</span>
          </div>
          <div className="detail-item">
            <span className="label">Category:</span>
            <span className="value">{transaction.merchant_category}</span>
          </div>
          <div className="detail-item">
            <span className="label">Distance from Home:</span>
            <span className="value">{transaction.distance_from_home} km</span>
          </div>
          <div className="detail-item">
            <span className="label">Time:</span>
            <span className="value">
              {transaction.hour}:00, Day {transaction.day_of_week + 1}
            </span>
          </div>
          <div className="detail-item">
            <span className="label">Device:</span>
            <span className="value">{transaction.device_type}</span>
          </div>
          <div className="detail-item">
            <span className="label">Payment Method:</span>
            <span className="value">{transaction.payment_method}</span>
          </div>
          <div className="detail-item">
            <span className="label">International:</span>
            <span className="value">{transaction.is_international ? 'Yes' : 'No'}</span>
          </div>
          <div className="detail-item">
            <span className="label">Failed PIN Attempts:</span>
            <span className="value">{transaction.failed_pin_attempts}</span>
          </div>
          <div className="detail-item">
            <span className="label">Account Age:</span>
            <span className="value">{transaction.account_age_days} days</span>
          </div>
          <div className="detail-item">
            <span className="label">Recent Activity:</span>
            <span className="value">{transaction.transactions_last_hour} txn/hour</span>
          </div>
        </div>
      </div>

      {isFraud && (
        <div className="fraud-indicators">
          <h3>Fraud Indicators</h3>
          <ul>
            {transaction.amount > 1000 && (
              <li>• High transaction amount (${transaction.amount})</li>
            )}
            {transaction.distance_from_home > 500 && (
              <li>• Unusual distance from home ({transaction.distance_from_home} km)</li>
            )}
            {transaction.transactions_last_hour > 3 && (
              <li>• Multiple rapid transactions ({transaction.transactions_last_hour} in last hour)</li>
            )}
            {transaction.is_international === 1 && (
              <li>• International transaction</li>
            )}
            {transaction.failed_pin_attempts > 0 && (
              <li>• Failed PIN attempts detected ({transaction.failed_pin_attempts})</li>
            )}
            {transaction.account_age_days < 30 && (
              <li>• New account (only {transaction.account_age_days} days old)</li>
            )}
            {(transaction.hour >= 0 && transaction.hour <= 6) && (
              <li>• Transaction during night hours</li>
            )}
          </ul>
        </div>
      )}

      <div className="recommendation">
        <h3>Recommendation</h3>
        <p>
          {isFraud ? (
            <>
              <strong>Action Required:</strong> This transaction should be flagged for manual review. 
              Consider temporarily blocking the transaction and contacting the cardholder for verification.
            </>
          ) : (
            <>
              <strong>Safe to Proceed:</strong> This transaction exhibits normal patterns and can be 
              approved automatically. Continue monitoring for any unusual follow-up activity.
            </>
          )}
        </p>
      </div>
    </div>
  )
}

export default PredictionResult

import { useState } from 'react'
import { Send, RotateCcw } from 'lucide-react'

function TransactionForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    amount: '150.00',
    merchant_category: 'online_retail',
    distance_from_home: '25',
    hour: '14',
    day_of_week: '2',
    transactions_last_hour: '1',
    device_type: 'mobile',
    payment_method: 'credit_card',
    is_international: '0',
    failed_pin_attempts: '0',
    account_age_days: '365'
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Convert to proper types
    const transaction = {
      amount: parseFloat(formData.amount),
      merchant_category: formData.merchant_category,
      distance_from_home: parseFloat(formData.distance_from_home),
      hour: parseInt(formData.hour),
      day_of_week: parseInt(formData.day_of_week),
      transactions_last_hour: parseInt(formData.transactions_last_hour),
      device_type: formData.device_type,
      payment_method: formData.payment_method,
      is_international: parseInt(formData.is_international),
      failed_pin_attempts: parseInt(formData.failed_pin_attempts),
      account_age_days: parseFloat(formData.account_age_days)
    }
    
    onSubmit(transaction)
  }

  const loadSuspiciousExample = () => {
    setFormData({
      amount: '2500.00',
      merchant_category: 'travel',
      distance_from_home: '850',
      hour: '3',
      day_of_week: '6',
      transactions_last_hour: '8',
      device_type: 'desktop',
      payment_method: 'credit_card',
      is_international: '1',
      failed_pin_attempts: '2',
      account_age_days: '15'
    })
  }

  const resetForm = () => {
    setFormData({
      amount: '150.00',
      merchant_category: 'online_retail',
      distance_from_home: '25',
      hour: '14',
      day_of_week: '2',
      transactions_last_hour: '1',
      device_type: 'mobile',
      payment_method: 'credit_card',
      is_international: '0',
      failed_pin_attempts: '0',
      account_age_days: '365'
    })
  }

  return (
    <div className="transaction-form-container">
      <div className="form-header">
        <h2>Check Transaction</h2>
        <p>Enter transaction details to check for fraud</p>
      </div>

      <div className="example-buttons">
        <button onClick={resetForm} className="btn-secondary">
          <RotateCcw size={16} />
          Reset to Normal
        </button>
        <button onClick={loadSuspiciousExample} className="btn-warning">
          Load Suspicious Example
        </button>
      </div>

      <form onSubmit={handleSubmit} className="transaction-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Transaction Amount ($)</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              step="0.01"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Merchant Category</label>
            <select
              name="merchant_category"
              value={formData.merchant_category}
              onChange={handleChange}
              required
            >
              <option value="grocery">Grocery</option>
              <option value="restaurant">Restaurant</option>
              <option value="gas_station">Gas Station</option>
              <option value="online_retail">Online Retail</option>
              <option value="entertainment">Entertainment</option>
              <option value="travel">Travel</option>
              <option value="healthcare">Healthcare</option>
              <option value="utilities">Utilities</option>
            </select>
          </div>

          <div className="form-group">
            <label>Distance from Home (km)</label>
            <input
              type="number"
              name="distance_from_home"
              value={formData.distance_from_home}
              onChange={handleChange}
              step="0.1"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Hour of Day (0-23)</label>
            <input
              type="number"
              name="hour"
              value={formData.hour}
              onChange={handleChange}
              min="0"
              max="23"
              required
            />
          </div>

          <div className="form-group">
            <label>Day of Week</label>
            <select
              name="day_of_week"
              value={formData.day_of_week}
              onChange={handleChange}
              required
            >
              <option value="0">Monday</option>
              <option value="1">Tuesday</option>
              <option value="2">Wednesday</option>
              <option value="3">Thursday</option>
              <option value="4">Friday</option>
              <option value="5">Saturday</option>
              <option value="6">Sunday</option>
            </select>
          </div>

          <div className="form-group">
            <label>Transactions in Last Hour</label>
            <input
              type="number"
              name="transactions_last_hour"
              value={formData.transactions_last_hour}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Device Type</label>
            <select
              name="device_type"
              value={formData.device_type}
              onChange={handleChange}
              required
            >
              <option value="mobile">Mobile</option>
              <option value="desktop">Desktop</option>
              <option value="tablet">Tablet</option>
            </select>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <select
              name="payment_method"
              value={formData.payment_method}
              onChange={handleChange}
              required
            >
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="digital_wallet">Digital Wallet</option>
            </select>
          </div>

          <div className="form-group">
            <label>International Transaction</label>
            <select
              name="is_international"
              value={formData.is_international}
              onChange={handleChange}
              required
            >
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>
          </div>

          <div className="form-group">
            <label>Failed PIN Attempts</label>
            <input
              type="number"
              name="failed_pin_attempts"
              value={formData.failed_pin_attempts}
              onChange={handleChange}
              min="0"
              max="5"
              required
            />
          </div>

          <div className="form-group">
            <label>Account Age (days)</label>
            <input
              type="number"
              name="account_age_days"
              value={formData.account_age_days}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="btn-primary submit-btn"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="spinner"></div>
              Analyzing...
            </>
          ) : (
            <>
              <Send size={20} />
              Check Transaction
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default TransactionForm

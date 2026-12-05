import { useState } from 'react'
import axios from 'axios'
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react'

function BatchUpload({ apiUrl }) {
  const [file, setFile] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile && selectedFile.type === 'application/json') {
      setFile(selectedFile)
      setError(null)
    } else {
      setError('Please select a valid JSON file')
      setFile(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!file) {
      setError('Please select a file')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const fileContent = await file.text()
      const transactions = JSON.parse(fileContent)
      
      const response = await axios.post(`${apiUrl}/batch-predict`, {
        transactions: transactions
      })
      
      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to process batch')
      console.error('Batch prediction error:', err)
    } finally {
      setLoading(false)
    }
  }

  const downloadSampleJSON = () => {
    const sample = [
      {
        amount: 150.00,
        merchant_category: 'online_retail',
        distance_from_home: 25.5,
        hour: 14,
        day_of_week: 2,
        transactions_last_hour: 1,
        device_type: 'mobile',
        payment_method: 'credit_card',
        is_international: 0,
        failed_pin_attempts: 0,
        account_age_days: 365
      },
      {
        amount: 2500.00,
        merchant_category: 'travel',
        distance_from_home: 850.0,
        hour: 3,
        day_of_week: 6,
        transactions_last_hour: 8,
        device_type: 'desktop',
        payment_method: 'credit_card',
        is_international: 1,
        failed_pin_attempts: 2,
        account_age_days: 15
      }
    ]

    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample_transactions.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="batch-upload">
      <div className="batch-header">
        <h2>Batch Transaction Analysis</h2>
        <p>Upload multiple transactions for fraud detection</p>
      </div>

      <div className="upload-section">
        <form onSubmit={handleSubmit} className="upload-form">
          <div className="file-input-wrapper">
            <input
              type="file"
              accept=".json"
              onChange={handleFileChange}
              id="file-input"
              className="file-input"
            />
            <label htmlFor="file-input" className="file-label">
              <Upload size={24} />
              <span>{file ? file.name : 'Choose JSON file'}</span>
            </label>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="button-group">
            <button 
              type="button" 
              onClick={downloadSampleJSON}
              className="btn-secondary"
            >
              <FileText size={16} />
              Download Sample
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={!file || loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Analyze Batch
                </>
              )}
            </button>
          </div>
        </form>

        <div className="upload-info">
          <h3>File Format Requirements</h3>
          <p>Upload a JSON file containing an array of transaction objects. Each transaction must include:</p>
          <ul>
            <li>amount (number)</li>
            <li>merchant_category (string)</li>
            <li>distance_from_home (number)</li>
            <li>hour (0-23)</li>
            <li>day_of_week (0-6)</li>
            <li>transactions_last_hour (number)</li>
            <li>device_type (string)</li>
            <li>payment_method (string)</li>
            <li>is_international (0 or 1)</li>
            <li>failed_pin_attempts (number)</li>
            <li>account_age_days (number)</li>
          </ul>
        </div>
      </div>

      {results && (
        <div className="batch-results">
          <div className="results-summary">
            <h3>Analysis Results</h3>
            <div className="summary-cards">
              <div className="summary-card">
                <h4>Total Analyzed</h4>
                <p className="summary-number">{results.total_transactions}</p>
              </div>
              <div className="summary-card fraud">
                <h4>Fraud Detected</h4>
                <p className="summary-number">{results.fraud_detected}</p>
              </div>
              <div className="summary-card legitimate">
                <h4>Legitimate</h4>
                <p className="summary-number">{results.legitimate}</p>
              </div>
              <div className="summary-card">
                <h4>Fraud Rate</h4>
                <p className="summary-number">
                  {((results.fraud_detected / results.total_transactions) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          <div className="results-table-container">
            <h3>Transaction Details</h3>
            <table className="results-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Amount</th>
                  <th>Category</th>
                  <th>Prediction</th>
                  <th>Probability</th>
                  <th>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {results.results.map((result, index) => (
                  <tr key={index} className={result.prediction.is_fraud ? 'fraud-row' : 'legitimate-row'}>
                    <td>{index + 1}</td>
                    <td>${result.transaction.amount.toFixed(2)}</td>
                    <td>{result.transaction.merchant_category}</td>
                    <td>
                      <span className={`prediction-badge ${result.prediction.is_fraud ? 'fraud' : 'legitimate'}`}>
                        {result.prediction.is_fraud ? (
                          <><AlertCircle size={14} /> Fraud</>
                        ) : (
                          <><CheckCircle size={14} /> Legitimate</>
                        )}
                      </span>
                    </td>
                    <td>{(result.prediction.fraud_probability * 100).toFixed(1)}%</td>
                    <td>
                      <span className={`risk-badge ${result.prediction.risk_level.toLowerCase()}`}>
                        {result.prediction.risk_level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default BatchUpload

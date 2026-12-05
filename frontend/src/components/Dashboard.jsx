import { useState, useEffect } from 'react'
import axios from 'axios'
import { TrendingUp, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react'

function Dashboard({ apiUrl }) {
  const [stats, setStats] = useState(null)
  const [modelInfo, setModelInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, modelRes] = await Promise.all([
        axios.get(`${apiUrl}/stats`),
        axios.get(`${apiUrl}/model-info`)
      ])
      setStats(statsRes.data.stats)
      setModelInfo(modelRes.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  if (!stats || !modelInfo) {
    return <div className="error">Failed to load dashboard data</div>
  }

  const cards = [
    {
      title: 'Total Transactions',
      value: stats.total_transactions.toLocaleString(),
      icon: TrendingUp,
      color: 'blue'
    },
    {
      title: 'Fraud Detected',
      value: stats.fraud_count.toLocaleString(),
      subtitle: `${stats.fraud_percentage.toFixed(2)}%`,
      icon: AlertTriangle,
      color: 'red'
    },
    {
      title: 'Legitimate',
      value: stats.legitimate_count.toLocaleString(),
      subtitle: `${(100 - stats.fraud_percentage).toFixed(2)}%`,
      icon: CheckCircle,
      color: 'green'
    },
    {
      title: 'Avg Transaction',
      value: `$${stats.avg_amount.toFixed(2)}`,
      icon: DollarSign,
      color: 'purple'
    }
  ]

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard Overview</h2>
        <p>Real-time fraud detection statistics and model performance</p>
      </div>

      <div className="stats-grid">
        {cards.map((card, index) => {
          const Icon = card.icon
          return (
            <div key={index} className={`stat-card ${card.color}`}>
              <div className="stat-icon">
                <Icon size={32} />
              </div>
              <div className="stat-content">
                <h3>{card.title}</h3>
                <p className="stat-value">{card.value}</p>
                {card.subtitle && <p className="stat-subtitle">{card.subtitle}</p>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="model-performance">
        <h3>Model Performance Metrics</h3>
        <div className="metrics-grid">
          <div className="metric">
            <span className="metric-label">Model Type</span>
            <span className="metric-value">{modelInfo.model_type}</span>
          </div>
          <div className="metric">
            <span className="metric-label">Precision</span>
            <span className="metric-value">{(modelInfo.metrics.precision * 100).toFixed(2)}%</span>
          </div>
          <div className="metric">
            <span className="metric-label">Recall</span>
            <span className="metric-value">{(modelInfo.metrics.recall * 100).toFixed(2)}%</span>
          </div>
          <div className="metric">
            <span className="metric-label">F1 Score</span>
            <span className="metric-value">{(modelInfo.metrics.f1_score * 100).toFixed(2)}%</span>
          </div>
          <div className="metric">
            <span className="metric-label">ROC-AUC</span>
            <span className="metric-value">{(modelInfo.metrics.roc_auc * 100).toFixed(2)}%</span>
          </div>
        </div>
      </div>

      <div className="quick-insights">
        <h3>Quick Insights</h3>
        <div className="insights-grid">
          <div className="insight">
            <h4>Average Fraud Amount</h4>
            <p className="amount">${stats.avg_fraud_amount.toFixed(2)}</p>
            <p className="comparison">
              {stats.avg_fraud_amount > stats.avg_legitimate_amount 
                ? `${((stats.avg_fraud_amount / stats.avg_legitimate_amount - 1) * 100).toFixed(1)}% higher than legitimate`
                : 'Lower than legitimate transactions'}
            </p>
          </div>
          <div className="insight">
            <h4>Top Merchant Category</h4>
            <p className="category">
              {Object.entries(stats.categories).sort((a, b) => b[1] - a[1])[0][0]}
            </p>
            <p className="count">
              {Object.entries(stats.categories).sort((a, b) => b[1] - a[1])[0][1]} transactions
            </p>
          </div>
          <div className="insight">
            <h4>Most Used Device</h4>
            <p className="category">
              {Object.entries(stats.device_types).sort((a, b) => b[1] - a[1])[0][0]}
            </p>
            <p className="count">
              {Object.entries(stats.device_types).sort((a, b) => b[1] - a[1])[0][1]} transactions
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

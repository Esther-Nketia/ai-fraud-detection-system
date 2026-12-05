import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function Statistics({ apiUrl }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${apiUrl}/stats`)
      setStats(response.data.stats)
    } catch (error) {
      console.error('Error fetching statistics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading statistics...</div>
  }

  if (!stats) {
    return <div className="error">Failed to load statistics</div>
  }

  // Prepare data for charts
  const fraudDistribution = [
    { name: 'Legitimate', value: stats.legitimate_count, color: '#10b981' },
    { name: 'Fraud', value: stats.fraud_count, color: '#ef4444' }
  ]

  const categoryData = Object.entries(stats.categories).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    count: value
  }))

  const deviceData = Object.entries(stats.device_types).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    count: value
  }))

  const paymentData = Object.entries(stats.payment_methods).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    count: value
  }))

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#f43f5e', '#84cc16']

  return (
    <div className="statistics">
      <div className="stats-header">
        <h2>Dataset Statistics</h2>
        <p>Comprehensive analysis of transaction data</p>
      </div>

      <div className="chart-section">
        <h3>Fraud vs Legitimate Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={fraudDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {fraudDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Transactions by Merchant Category</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Device Type Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={deviceData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="count"
            >
              {deviceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Payment Methods</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={paymentData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="stats-summary">
        <h3>Summary Statistics</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <h4>Total Transactions</h4>
            <p className="big-number">{stats.total_transactions.toLocaleString()}</p>
          </div>
          <div className="summary-item">
            <h4>Fraud Rate</h4>
            <p className="big-number">{stats.fraud_percentage.toFixed(2)}%</p>
          </div>
          <div className="summary-item">
            <h4>Avg Transaction Amount</h4>
            <p className="big-number">${stats.avg_amount.toFixed(2)}</p>
          </div>
          <div className="summary-item">
            <h4>Avg Fraud Amount</h4>
            <p className="big-number fraud-amount">${stats.avg_fraud_amount.toFixed(2)}</p>
          </div>
          <div className="summary-item">
            <h4>Avg Legitimate Amount</h4>
            <p className="big-number legitimate-amount">${stats.avg_legitimate_amount.toFixed(2)}</p>
          </div>
          <div className="summary-item">
            <h4>Amount Difference</h4>
            <p className="big-number">
              {stats.avg_fraud_amount > stats.avg_legitimate_amount ? '+' : ''}
              ${(stats.avg_fraud_amount - stats.avg_legitimate_amount).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Statistics

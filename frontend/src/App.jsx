import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import PredictionResult from './components/PredictionResult'
import BatchUpload from './components/BatchUpload'
import Statistics from './components/Statistics'
import ModelInfo from './components/ModelInfo'
import { Shield, Activity, BarChart3, FileUp, Info } from 'lucide-react'

const API_BASE_URL = 'http://localhost:5000/api'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [apiStatus, setApiStatus] = useState(null)

  useEffect(() => {
    checkAPIHealth()
  }, [])

  const checkAPIHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`)
      setApiStatus(response.data)
    } catch (error) {
      console.error('API health check failed:', error)
      setApiStatus({ status: 'offline' })
    }
  }

  const handlePredict = async (transaction) => {
    setLoading(true)
    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, transaction)
      setPrediction(response.data)
      setActiveTab('result')
    } catch (error) {
      console.error('Prediction error:', error)
      alert('Prediction failed: ' + (error.response?.data?.error || error.message))
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'predict', label: 'Predict', icon: Shield },
    { id: 'batch', label: 'Batch Upload', icon: FileUp },
    { id: 'stats', label: 'Statistics', icon: BarChart3 },
    { id: 'model', label: 'Model Info', icon: Info },
  ]

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <Shield size={32} className="logo-icon" />
            <h1>Fraud Detection AI</h1>
          </div>
          <div className="api-status">
            <div className={`status-indicator ${apiStatus?.status === 'healthy' ? 'online' : 'offline'}`}></div>
            <span>{apiStatus?.status === 'healthy' ? 'API Online' : 'API Offline'}</span>
          </div>
        </div>
      </header>

      <div className="container">
        <nav className="tabs">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={20} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <main className="main-content">
          {activeTab === 'dashboard' && <Dashboard apiUrl={API_BASE_URL} />}
          
          {activeTab === 'predict' && (
            <TransactionForm 
              onSubmit={handlePredict} 
              loading={loading}
            />
          )}
          
          {activeTab === 'result' && prediction && (
            <PredictionResult prediction={prediction} />
          )}
          
          {activeTab === 'batch' && (
            <BatchUpload apiUrl={API_BASE_URL} />
          )}
          
          {activeTab === 'stats' && (
            <Statistics apiUrl={API_BASE_URL} />
          )}
          
          {activeTab === 'model' && (
            <ModelInfo apiUrl={API_BASE_URL} />
          )}
        </main>
      </div>

      <footer className="footer">
        <p>Fraud Detection AI System - Team Tech Alpha</p>
        <p>BCA UG_AI_GEN_154 Project</p>
      </footer>
    </div>
  )
}

export default App

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Brain, Target, TrendingUp, Award } from 'lucide-react'

function ModelInfo({ apiUrl }) {
  const [modelInfo, setModelInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchModelInfo()
  }, [])

  const fetchModelInfo = async () => {
    try {
      const response = await axios.get(`${apiUrl}/model-info`)
      setModelInfo(response.data)
    } catch (error) {
      console.error('Error fetching model info:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading model information...</div>
  }

  if (!modelInfo) {
    return <div className="error">Failed to load model information</div>
  }

  const metrics = [
    {
      name: 'Precision',
      value: (modelInfo.metrics.precision * 100).toFixed(2),
      description: 'Accuracy of fraud predictions',
      icon: Target,
      color: 'blue'
    },
    {
      name: 'Recall',
      value: (modelInfo.metrics.recall * 100).toFixed(2),
      description: 'Percentage of fraud detected',
      icon: TrendingUp,
      color: 'green'
    },
    {
      name: 'F1 Score',
      value: (modelInfo.metrics.f1_score * 100).toFixed(2),
      description: 'Balance of precision and recall',
      icon: Award,
      color: 'purple'
    },
    {
      name: 'ROC-AUC',
      value: (modelInfo.metrics.roc_auc * 100).toFixed(2),
      description: 'Overall model performance',
      icon: Brain,
      color: 'orange'
    }
  ]

  return (
    <div className="model-info">
      <div className="model-header">
        <Brain size={48} className="model-icon" />
        <div>
          <h2>Model Information</h2>
          <p className="model-type">{modelInfo.model_type}</p>
        </div>
      </div>

      <div className="metrics-showcase">
        <h3>Performance Metrics</h3>
        <div className="metrics-grid-large">
          {metrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <div key={index} className={`metric-card ${metric.color}`}>
                <div className="metric-icon">
                  <Icon size={32} />
                </div>
                <div className="metric-content">
                  <h4>{metric.name}</h4>
                  <p className="metric-value-large">{metric.value}%</p>
                  <p className="metric-description">{metric.description}</p>
                </div>
                <div className="metric-bar">
                  <div 
                    className="metric-bar-fill"
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="features-section">
        <h3>Model Features ({modelInfo.features.length})</h3>
        <p className="section-description">
          The model uses the following features to make predictions:
        </p>
        <div className="features-grid">
          {modelInfo.features.map((feature, index) => (
            <div key={index} className="feature-tag">
              {feature.replace(/_/g, ' ')}
            </div>
          ))}
        </div>
      </div>

      <div className="model-details">
        <h3>Model Capabilities</h3>
        <div className="capabilities-grid">
          <div className="capability">
            <h4>Real-time Detection</h4>
            <p>Analyzes transactions in milliseconds for instant fraud detection</p>
          </div>
          <div className="capability">
            <h4>Pattern Recognition</h4>
            <p>Identifies complex fraud patterns across multiple dimensions</p>
          </div>
          <div className="capability">
            <h4>Adaptive Learning</h4>
            <p>Can be retrained with new data to adapt to emerging fraud tactics</p>
          </div>
          <div className="capability">
            <h4>High Accuracy</h4>
            <p>Achieves {(modelInfo.metrics.f1_score * 100).toFixed(1)}% F1 score with balanced precision and recall</p>
          </div>
        </div>
      </div>

      <div className="technical-info">
        <h3>Technical Specifications</h3>
        <div className="tech-specs">
          <div className="spec-item">
            <span className="spec-label">Algorithm:</span>
            <span className="spec-value">{modelInfo.model_type}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Input Features:</span>
            <span className="spec-value">{modelInfo.features.length}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Output:</span>
            <span className="spec-value">Binary Classification (Fraud/Legitimate)</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Preprocessing:</span>
            <span className="spec-value">Standard Scaling, Label Encoding, SMOTE</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Training Method:</span>
            <span className="spec-value">Supervised Learning with Class Balancing</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Evaluation:</span>
            <span className="spec-value">80/20 Train-Test Split, Cross-Validation</span>
          </div>
        </div>
      </div>

      <div className="metrics-explanation">
        <h3>Understanding the Metrics</h3>
        <div className="explanation-grid">
          <div className="explanation-item">
            <h4>Precision</h4>
            <p>
              Of all transactions predicted as fraud, {(modelInfo.metrics.precision * 100).toFixed(1)}% 
              are actually fraudulent. High precision means fewer false alarms.
            </p>
          </div>
          <div className="explanation-item">
            <h4>Recall</h4>
            <p>
              The model catches {(modelInfo.metrics.recall * 100).toFixed(1)}% of all actual fraud cases. 
              High recall means fewer frauds slip through.
            </p>
          </div>
          <div className="explanation-item">
            <h4>F1 Score</h4>
            <p>
              The harmonic mean of precision and recall, providing a single balanced metric. 
              A score of {(modelInfo.metrics.f1_score * 100).toFixed(1)}% indicates excellent overall performance.
            </p>
          </div>
          <div className="explanation-item">
            <h4>ROC-AUC</h4>
            <p>
              Area under the ROC curve of {(modelInfo.metrics.roc_auc * 100).toFixed(1)}% shows 
              the model's ability to distinguish between fraud and legitimate transactions.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ModelInfo

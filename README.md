
# AI-Powered Financial Fraud Detection System

A machine learning application designed to identify potentially fraudulent financial transactions using XGBoost, Python, Flask, and React.

## Project Overview

This project demonstrates how artificial intelligence and machine learning can support financial fraud detection by analysing transaction patterns and classifying transactions as fraudulent or legitimate.

Developed as a collaborative academic project at Graphic Era University, India.

## Key Features

- Individual transaction fraud prediction
- Batch transaction analysis through JSON uploads
- Interactive analytics dashboard
- Fraud probability and risk assessment
- Transaction statistics and visualisations
- Model performance monitoring
- REST API integration
- API health monitoring

## Technologies Used

### Backend
- Python
- Flask
- Flask-CORS
- Pandas
- NumPy

### Machine Learning
- XGBoost
- Scikit-learn
- SMOTE
- Feature engineering
- Standard scaling and label encoding

### Frontend
- React.js
- JavaScript
- Vite
- HTML and CSS

## Dataset

The project uses 10,000 synthetic financial transactions:

- 9,000 legitimate transactions
- 1,000 fraudulent transactions
- 16 model input features
- 80/20 training and testing split

## Model Evaluation

The XGBoost model demonstrated approximately 98% F1 score and 99.8% ROC-AUC during evaluation on synthetic data.

![Model Evaluation](model_evaluation.png)

These results represent experimental performance and have not been validated against real-world banking transactions.

## My Contributions

- Backend API development using Python and Flask
- REST API endpoint design
- Transaction data preprocessing
- Machine learning model integration
- Frontend and backend integration testing

## Project Structure

    ai-fraud-detection-system/
    ├── backend/
    │   └── app.py
    ├── frontend/
    ├── generate_synthetic_data.py
    ├── train_model.py
    ├── model_metrics.json
    ├── model_evaluation.png
    ├── requirements.txt
    ├── .gitignore
    └── README.md

## Future Improvements

- User authentication and authorisation
- Database integration
- Enhanced API security
- Cloud deployment
- Real-world dataset validation
- Automated testing and CI/CD

## Project Credits

Developed by Team Tech Alpha.

Academic Programme: Bachelor of Computer Applications (BCA)

Institution: Graphic Era University, India

Contributor: Esther Nketia

## Disclaimer

This project is an academic prototype intended for educational and research purposes. It is not a production-ready financial fraud detection system.



## Application Screenshots

### Dashboard Overview
![Dashboard](screenshots/dashboardOverview.png)

### Legitimate Transaction
![Legitimate Transaction](screenshots/legitimate.png)

### Fraud Detection
![Fraud Detection](screenshots/fraud-detected.png)

### Batch Transaction Analysis
![Batch Analysis](screenshots/batch-analysis.png)

### Model Performance
![Model Performance](screenshots/model-performance.png)



## Installation and Setup

### Prerequisites

- Python 3
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Esther-Nketia/ai-fraud-detection-system.git
cd ai-fraud-detection-system
```

### 2. Set Up the Python Environment

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Generate the Dataset and Train the Model

```bash
python generate_synthetic_data.py
python train_model.py
```

### 4. Start the Backend

```bash
python backend/app.py
```

Backend: http://localhost:5000

### 5. Start the Frontend

Open a separate terminal and run:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000

## Project Disclaimer

This application was developed for academic and educational
purposes using synthetic financial transaction data.
It is not intended for production financial fraud detection
without further security testing and real-world validation.

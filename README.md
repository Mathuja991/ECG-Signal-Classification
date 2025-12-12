# Hospital ECG Classification System

A comprehensive web application for ECG analysis using CNN-LSTM deep learning model, designed for hospital environments with patient management, real-time ECG visualization, and automated classification.

## 🏗️ Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python 3.9+
- **Model**: TensorFlow SavedModel (CNN-LSTM)
- **Database**: PostgreSQL
- **Authentication**: JWT + SSO (OAuth2/SAML)
- **Input Format**: CSV ECG data

### Frontend (Next.js)
- **Framework**: Next.js 14 with TypeScript
- **UI Library**: Material-UI (MUI)
- **Charts**: Chart.js + Plotly.js
- **State Management**: React Context API

### Database
- **PostgreSQL**: Patient records, ECG data, predictions
- **Tables**: users, patients, ecg_records, predictions

## 📋 Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- PostgreSQL 14 or higher
- Your trained CNN-LSTM model in SavedModel format

## 🚀 Quick Start

### 1. Database Setup

```bash
# Install PostgreSQL and create database
createdb ecg_hospital

# Or using psql
psql -U postgres
CREATE DATABASE ecg_hospital;
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file and configure
copy .env.example .env
# Edit .env with your settings

# Place your SavedModel in backend/models/saved_model/
# Your model directory structure should be:
# backend/models/saved_model/
#   ├── saved_model.pb
#   ├── variables/
#   │   ├── variables.data-00000-of-00001
#   │   └── variables.index
#   └── assets/ (if any)

# Run database migrations (creates tables)
python -c "from database import Base, engine; Base.metadata.create_all(bind=engine)"

# Start the backend server
python main.py
```

Backend will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
copy .env.local.example .env.local
# Edit if needed (default points to localhost:8000)

# Start development server
npm run dev
```

Frontend will be available at `http://localhost:3000`

## 🔧 Configuration

### Backend Configuration (.env)

```env
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/ecg_hospital

# Model
MODEL_PATH=./models/saved_model

# SSO (Update with your provider)
SSO_ENABLED=True
SSO_CLIENT_ID=your-client-id
SSO_CLIENT_SECRET=your-client-secret
SSO_AUTHORIZATION_URL=https://your-sso-provider.com/oauth/authorize
SSO_TOKEN_URL=https://your-sso-provider.com/oauth/token
SSO_USERINFO_URL=https://your-sso-provider.com/oauth/userinfo

# Security
SECRET_KEY=your-secret-key-change-in-production
```

### Frontend Configuration (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 📊 Model Requirements

Your CNN-LSTM model should:

1. **Input**: Accept CSV files with ECG data
2. **Format**: TensorFlow SavedModel
3. **Output**: Classification probabilities for ECG conditions

### CSV Format Expected

The system expects CSV files with ECG lead data. Example formats supported:

**Option 1: With headers**
```csv
time,lead_I,lead_II,lead_III,aVR,aVL,aVF,V1,V2,V3,V4,V5,V6
0.000,0.05,0.12,0.07,-0.09,0.02,0.10,0.03,0.08,0.15,0.20,0.18,0.12
0.002,0.06,0.13,0.08,-0.08,0.03,0.11,0.04,0.09,0.16,0.21,0.19,0.13
...
```

**Option 2: Raw values (no headers)**
```csv
0.05,0.12,0.07,-0.09,0.02,0.10,0.03,0.08,0.15,0.20,0.18,0.12
0.06,0.13,0.08,-0.08,0.03,0.11,0.04,0.09,0.16,0.21,0.19,0.13
...
```

### Customizing for Your Model

Edit `backend/models/ecg_classifier.py`:

1. **Update class names** (line 18):
```python
self.class_names = [
    "Your Class 1",
    "Your Class 2",
    # ... add your classes
]
```

2. **Adjust preprocessing** (line 48-70):
```python
def preprocess_csv(self, csv_path: str) -> np.ndarray:
    # Customize based on your model's input requirements
    # - Normalization method
    # - Reshaping
    # - Feature extraction
```

3. **Update model input/output keys** (line 85-95):
```python
# Adjust based on your SavedModel signature
predictions = self.infer(input_tensor)
output_key = list(predictions.keys())[0]  # Update if needed
```

## 👥 Creating Users

### Option 1: Using Python Script

```python
from database import SessionLocal
from db.models import User
from auth import get_password_hash

db = SessionLocal()

# Create admin user
admin = User(
    email="admin@hospital.com",
    username="admin",
    hashed_password=get_password_hash("admin123"),
    full_name="Admin User",
    role="admin",
    is_active=True,
    is_sso_user=False
)

db.add(admin)
db.commit()
```

### Option 2: Using API

```bash
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@hospital.com",
    "username": "doctor1",
    "password": "password123",
    "full_name": "Dr. John Doe",
    "role": "doctor",
    "department": "Cardiology"
  }'
```

## 🎯 User Roles

- **admin**: Full system access
- **doctor**: Patient management, ECG analysis, view all records
- **nurse**: Patient management, ECG analysis
- **lab_tech**: ECG analysis only

## 📱 Features

### Dashboard
- Total patients count
- Total ECG records
- Today's analyses
- Pending analyses
- Classification distribution chart
- Recent analyses list

### Patient Management
- Create, read, update, delete patients
- Search by name, ID, or email
- View patient history
- Track all ECG records per patient

### ECG Analysis
- Upload CSV ECG files
- Real-time AI-powered classification
- Confidence scores
- Risk level assessment
- Clinical recommendations
- Probability distribution for all classes

### Authentication
- Username/password login
- SSO integration (OAuth2/SAML)
- Role-based access control
- JWT token authentication

## 🔒 SSO Integration

### Azure AD Example

1. Register application in Azure AD
2. Update `.env`:
```env
SSO_PROVIDER=azure
SSO_CLIENT_ID=your-azure-client-id
SSO_CLIENT_SECRET=your-azure-client-secret
SSO_AUTHORIZATION_URL=https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize
SSO_TOKEN_URL=https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token
SSO_USERINFO_URL=https://graph.microsoft.com/v1.0/me
```

### Okta Example

```env
SSO_PROVIDER=okta
SSO_CLIENT_ID=your-okta-client-id
SSO_CLIENT_SECRET=your-okta-client-secret
SSO_AUTHORIZATION_URL=https://your-domain.okta.com/oauth2/v1/authorize
SSO_TOKEN_URL=https://your-domain.okta.com/oauth2/v1/token
SSO_USERINFO_URL=https://your-domain.okta.com/oauth2/v1/userinfo
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest tests/ -v
```

### Frontend Tests

```bash
cd frontend
npm run test
```

## 📦 Production Deployment

### Backend

```bash
# Install production server
pip install gunicorn

# Run with gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 🐛 Troubleshooting

### Model Loading Issues

**Error**: "Failed to load model"
- Verify SavedModel directory structure
- Check MODEL_PATH in .env
- Ensure TensorFlow version compatibility

### Database Connection Issues

**Error**: "Could not connect to database"
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

### SSO Issues

**Error**: "SSO authentication failed"
- Verify SSO credentials
- Check redirect URI matches configuration
- Ensure SSO provider is accessible

## 📚 API Documentation

Full API documentation available at `http://localhost:8000/docs` when backend is running.

### Key Endpoints

- `POST /auth/login` - Login with credentials
- `GET /auth/sso/login` - Initiate SSO login
- `GET /patients/` - List patients
- `POST /patients/` - Create patient
- `POST /ecg/upload-and-analyze` - Upload and analyze ECG
- `GET /dashboard/stats` - Get dashboard statistics

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Check documentation
- Review API docs at `/docs`
- Check logs in `backend/logs/app.log`

## 🎨 Screenshots

### Dashboard
![Dashboard with statistics and charts]

### ECG Analysis
![ECG analysis interface with results]

### Patient Management
![Patient list and management interface]

---

**Built with ❤️ for better healthcare**

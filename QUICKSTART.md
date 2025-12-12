# Quick Start Guide - Hospital ECG System

## Prerequisites Check

Before starting, ensure you have:
- ✅ Python 3.9+ installed
- ✅ Node.js 18+ installed
- ✅ PostgreSQL 14+ installed
- ✅ Your model file: `ecg_cnn_lstm.h5`

## Step-by-Step Setup

### STEP 1: Database Setup

Open Command Prompt or PowerShell and run:

```bash
# Create the database
createdb ecg_hospital

# If that doesn't work, use psql:
psql -U postgres
# Then in psql:
CREATE DATABASE ecg_hospital;
\q
```

### STEP 2: Backend Setup

```bash
# Navigate to backend directory
cd d:\DL\backend

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from example
copy .env.example .env

# IMPORTANT: Place your model file here
# Copy ecg_cnn_lstm.h5 to: d:\DL\backend\models\ecg_cnn_lstm.h5
```

### STEP 3: Configure Environment

Edit `d:\DL\backend\.env` file with your settings:

```env
# Database (update password if needed)
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/ecg_hospital

# Model (should already be correct)
MODEL_PATH=./models/ecg_cnn_lstm.h5

# Security (generate a secure key for production)
SECRET_KEY=your-secret-key-change-in-production

# SSO (optional - can leave as is for now)
SSO_ENABLED=False
```

### STEP 4: Initialize Database

```bash
# Still in d:\DL\backend with venv activated
# Create database tables
python -c "from database import Base, engine; Base.metadata.create_all(bind=engine)"

# (Optional) Load sample data
# First install psql, then:
psql -U postgres -d ecg_hospital -f ../database/schema.sql
psql -U postgres -d ecg_hospital -f ../database/seed.sql
```

### STEP 5: Create First User (Admin)

```bash
# Create a Python script to add admin user
# Run this in Python:
python
```

Then paste this in the Python shell:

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
print("Admin user created!")
print("Username: admin")
print("Password: admin123")
db.close()
exit()
```

### STEP 6: Start Backend Server

```bash
# Make sure you're in d:\DL\backend with venv activated
python main.py
```

You should see:
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Keep this terminal open!** Backend is now running.

### STEP 7: Frontend Setup (New Terminal)

Open a NEW terminal/command prompt:

```bash
# Navigate to frontend directory
cd d:\DL\frontend

# Install dependencies (this may take a few minutes)
npm install

# Create environment file
copy .env.local.example .env.local

# Start development server
npm run dev
```

You should see:
```
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
- Local:        http://localhost:3000
```

### STEP 8: Access the Application

Open your browser and go to:
```
http://localhost:3000
```

**Login with:**
- Username: `admin`
- Password: `admin123`

## 🎯 Testing the System

### Test 1: Login
1. Go to http://localhost:3000
2. Enter username: `admin`, password: `admin123`
3. Click "Sign In"
4. You should see the dashboard

### Test 2: Create a Patient
1. Click "Patients" in the navigation
2. Click "New Patient" button
3. Fill in patient details:
   - Patient ID: P001
   - First Name: John
   - Last Name: Doe
   - Date of Birth: 1990-01-01
   - Gender: Male
   - Phone: 555-0100
4. Click "Create Patient"

### Test 3: Analyze ECG
1. Click "ECG Analysis" in the navigation
2. Enter Patient ID: P001
3. Click "Search"
4. Upload your CSV ECG file
5. Click "Analyze ECG"
6. View the results!

## 📁 CSV File Format

Your CSV should look like this:

```csv
0.05,0.12,0.07,0.09,0.02,0.10,0.03,0.08,0.15,0.20,0.18,0.12
0.06,0.13,0.08,0.08,0.03,0.11,0.04,0.09,0.16,0.21,0.19,0.13
...
```

Or with headers:
```csv
lead_1,lead_2,lead_3,lead_4,lead_5,lead_6,lead_7,lead_8,lead_9,lead_10,lead_11,lead_12
0.05,0.12,0.07,0.09,0.02,0.10,0.03,0.08,0.15,0.20,0.18,0.12
...
```

## 🐛 Troubleshooting

### Backend won't start
**Error: "No module named 'fastapi'"**
- Solution: Make sure virtual environment is activated
- Run: `venv\Scripts\activate` then `pip install -r requirements.txt`

**Error: "Could not connect to database"**
- Solution: Check PostgreSQL is running
- Verify DATABASE_URL in `.env` file
- Test connection: `psql -U postgres -d ecg_hospital`

**Error: "Failed to load model"**
- Solution: Ensure `ecg_cnn_lstm.h5` is in `backend\models\` folder
- Check MODEL_PATH in `.env` file

### Frontend won't start
**Error: "npm: command not found"**
- Solution: Install Node.js from https://nodejs.org/

**Error: Port 3000 already in use**
- Solution: Kill the process or use different port
- Run: `npm run dev -- -p 3001`

### Can't login
**Error: "Incorrect username or password"**
- Solution: Make sure you created the admin user (Step 5)
- Try creating user again

## 📊 API Documentation

Once backend is running, visit:
```
http://localhost:8000/docs
```

This shows all available API endpoints with interactive testing.

## 🛑 Stopping the Servers

### Stop Backend
- Press `Ctrl + C` in the backend terminal

### Stop Frontend
- Press `Ctrl + C` in the frontend terminal

## 🔄 Restarting Later

When you want to run the system again:

**Terminal 1 (Backend):**
```bash
cd d:\DL\backend
venv\Scripts\activate
python main.py
```

**Terminal 2 (Frontend):**
```bash
cd d:\DL\frontend
npm run dev
```

## 📝 Default Test Credentials

If you loaded the seed data, you can also use:

| Username | Password | Role |
|----------|----------|------|
| admin | password123 | Admin |
| doctor1 | password123 | Doctor |
| nurse1 | password123 | Nurse |
| labtech1 | password123 | Lab Tech |

## ✅ Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `ecg_hospital` created
- [ ] Backend dependencies installed
- [ ] Model file `ecg_cnn_lstm.h5` placed in `backend\models\`
- [ ] `.env` file created and configured
- [ ] Database tables created
- [ ] Admin user created
- [ ] Backend server running on port 8000
- [ ] Frontend dependencies installed
- [ ] Frontend server running on port 3000
- [ ] Can login to http://localhost:3000
- [ ] Can create patients
- [ ] Can analyze ECG files

## 🎉 You're Ready!

Once all steps are complete, you have a fully functional Hospital ECG Classification System!

Need help? Check the logs:
- Backend logs: Terminal output or `backend\logs\app.log`
- Frontend logs: Browser console (F12)

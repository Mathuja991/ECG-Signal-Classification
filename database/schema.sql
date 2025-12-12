-- Hospital ECG Classification System Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255),
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    department VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_sso_user BOOLEAN DEFAULT FALSE,
    sso_provider VARCHAR(100),
    sso_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patients table
CREATE TABLE IF NOT EXISTS patients (
    id SERIAL PRIMARY KEY,
    patient_id VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    date_of_birth TIMESTAMP NOT NULL,
    gender VARCHAR(20) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    medical_history JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ECG Records table
CREATE TABLE IF NOT EXISTS ecg_records (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id),
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    recording_date TIMESTAMP,
    duration_seconds FLOAT,
    sampling_rate INTEGER,
    num_leads INTEGER,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Predictions table
CREATE TABLE IF NOT EXISTS predictions (
    id SERIAL PRIMARY KEY,
    ecg_record_id INTEGER UNIQUE NOT NULL REFERENCES ecg_records(id) ON DELETE CASCADE,
    predicted_class VARCHAR(255) NOT NULL,
    confidence_score FLOAT NOT NULL,
    all_probabilities JSONB,
    risk_level VARCHAR(50),
    recommendations TEXT,
    model_version VARCHAR(50),
    inference_time_ms FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_patients_patient_id ON patients(patient_id);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_ecg_records_patient ON ecg_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_ecg_records_status ON ecg_records(status);
CREATE INDEX IF NOT EXISTS idx_ecg_records_created ON ecg_records(created_at);
CREATE INDEX IF NOT EXISTS idx_predictions_ecg_record ON predictions(ecg_record_id);

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update timestamp triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ecg_records_updated_at BEFORE UPDATE ON ecg_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

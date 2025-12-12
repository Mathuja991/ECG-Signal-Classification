from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Text, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)  # Nullable for SSO users
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # doctor, nurse, lab_tech, admin
    department = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_sso_user = Column(Boolean, default=False)
    sso_provider = Column(String, nullable=True)
    sso_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    ecg_records = relationship("ECGRecord", back_populates="created_by_user")


class Patient(Base):
    __tablename__ = "patients"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String, unique=True, index=True, nullable=False)  # Hospital ID
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    date_of_birth = Column(DateTime, nullable=False)
    gender = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    address = Column(Text, nullable=True)
    medical_history = Column(JSON, nullable=True)  # Store as JSON
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    ecg_records = relationship("ECGRecord", back_populates="patient", cascade="all, delete-orphan")


class ECGRecord(Base):
    __tablename__ = "ecg_records"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # File information
    file_path = Column(String, nullable=False)
    file_name = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    
    # ECG metadata
    recording_date = Column(DateTime, nullable=True)
    duration_seconds = Column(Float, nullable=True)
    sampling_rate = Column(Integer, nullable=True)
    num_leads = Column(Integer, nullable=True)
    
    # Analysis status
    status = Column(String, default="pending")  # pending, processing, completed, failed
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    patient = relationship("Patient", back_populates="ecg_records")
    created_by_user = relationship("User", back_populates="ecg_records")
    prediction = relationship("Prediction", back_populates="ecg_record", uselist=False, cascade="all, delete-orphan")


class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    ecg_record_id = Column(Integer, ForeignKey("ecg_records.id"), nullable=False, unique=True)
    
    # Prediction results
    predicted_class = Column(String, nullable=False)
    confidence_score = Column(Float, nullable=False)
    all_probabilities = Column(JSON, nullable=True)  # Store all class probabilities
    
    # Additional analysis
    risk_level = Column(String, nullable=True)  # low, medium, high, critical
    recommendations = Column(Text, nullable=True)
    
    # Model information
    model_version = Column(String, nullable=True)
    inference_time_ms = Column(Float, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    ecg_record = relationship("ECGRecord", back_populates="prediction")

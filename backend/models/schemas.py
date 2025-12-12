from pydantic import BaseModel, EmailStr, Field, validator
from datetime import datetime
from typing import Optional, Dict, List


# ============= User Schemas =============

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    role: str
    department: Optional[str] = None


class UserCreate(UserBase):
    password: Optional[str] = None  # Optional for SSO users


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_sso_user: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ============= Patient Schemas =============

class PatientBase(BaseModel):
    patient_id: str
    first_name: str
    last_name: str
    date_of_birth: datetime
    gender: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    medical_history: Optional[Dict] = None


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    medical_history: Optional[Dict] = None


class PatientResponse(PatientBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


# ============= ECG Record Schemas =============

class ECGRecordBase(BaseModel):
    patient_id: int
    recording_date: Optional[datetime] = None
    duration_seconds: Optional[float] = None
    sampling_rate: Optional[int] = None
    num_leads: Optional[int] = None


class ECGRecordCreate(ECGRecordBase):
    pass


class ECGRecordResponse(ECGRecordBase):
    id: int
    file_name: str
    file_size: int
    status: str
    created_at: datetime
    created_by: int
    
    class Config:
        from_attributes = True


# ============= Prediction Schemas =============

class PredictionBase(BaseModel):
    predicted_class: str
    confidence_score: float
    all_probabilities: Optional[Dict[str, float]] = None
    risk_level: Optional[str] = None
    recommendations: Optional[str] = None


class PredictionResponse(PredictionBase):
    id: int
    ecg_record_id: int
    model_version: Optional[str] = None
    inference_time_ms: Optional[float] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


# ============= Combined Response Schemas =============

class ECGAnalysisResponse(BaseModel):
    """Complete ECG analysis result with record and prediction"""
    ecg_record: ECGRecordResponse
    prediction: Optional[PredictionResponse] = None
    patient: PatientResponse


class PatientHistoryResponse(BaseModel):
    """Patient with their ECG history"""
    patient: PatientResponse
    ecg_records: List[ECGAnalysisResponse]
    total_records: int


# ============= File Upload Schemas =============

class ECGUploadResponse(BaseModel):
    message: str
    ecg_record_id: int
    file_name: str
    status: str


# ============= Statistics Schemas =============

class DashboardStats(BaseModel):
    total_patients: int
    total_ecg_records: int
    total_analyses_today: int
    pending_analyses: int
    recent_analyses: List[ECGAnalysisResponse]
    class_distribution: Dict[str, int]

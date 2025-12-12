from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from pathlib import Path
import shutil
from datetime import datetime
import os

from database import get_db
from db.models import User, Patient, ECGRecord, Prediction
from models.schemas import (
    ECGRecordResponse,
    ECGAnalysisResponse,
    ECGUploadResponse,
    PredictionResponse
)
from models.ecg_classifier import get_model
from auth import get_current_active_user, check_user_role
from config import get_settings
from loguru import logger

settings = get_settings()
router = APIRouter(prefix="/ecg", tags=["ECG Analysis"])

# Ensure upload directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=ECGUploadResponse)
async def upload_ecg(
    patient_id: int = Form(...),
    file: UploadFile = File(...),
    recording_date: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role(["admin", "doctor", "nurse", "lab_tech"]))
):
    """Upload ECG CSV file for a patient"""
    # Validate patient exists
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found"
        )
    
    # Validate file type
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV files are supported"
        )
    
    # Check file size
    file.file.seek(0, 2)  # Seek to end
    file_size = file.file.tell()
    file.file.seek(0)  # Reset to beginning
    
    if file_size > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE} bytes"
        )
    
    # Generate unique filename
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"{patient.patient_id}_{timestamp}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        logger.error(f"Error saving file: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save file"
        )
    
    # Create ECG record
    ecg_record = ECGRecord(
        patient_id=patient_id,
        created_by=current_user.id,
        file_path=file_path,
        file_name=file.filename,
        file_size=file_size,
        recording_date=datetime.fromisoformat(recording_date) if recording_date else None,
        status="pending"
    )
    
    db.add(ecg_record)
    db.commit()
    db.refresh(ecg_record)
    
    return ECGUploadResponse(
        message="ECG file uploaded successfully",
        ecg_record_id=ecg_record.id,
        file_name=file.filename,
        status="pending"
    )


@router.post("/analyze/{ecg_record_id}", response_model=ECGAnalysisResponse)
async def analyze_ecg(
    ecg_record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role(["admin", "doctor", "nurse", "lab_tech"]))
):
    """Run ECG analysis on uploaded file"""
    # Get ECG record
    ecg_record = db.query(ECGRecord).filter(ECGRecord.id == ecg_record_id).first()
    
    if not ecg_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"ECG record with ID {ecg_record_id} not found"
        )
    
    # Check if already analyzed
    if ecg_record.prediction:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="ECG record has already been analyzed"
        )
    
    # Update status to processing
    ecg_record.status = "processing"
    db.commit()
    
    try:
        # Load model and run prediction
        model = get_model()
        result = model.predict_from_csv(ecg_record.file_path)
        
        # Create prediction record
        prediction = Prediction(
            ecg_record_id=ecg_record.id,
            predicted_class=result["predicted_class"],
            confidence_score=result["confidence_score"],
            all_probabilities=result["all_probabilities"],
            risk_level=result["risk_level"],
            recommendations=result["recommendations"],
            model_version="1.0.0",
            inference_time_ms=result["inference_time_ms"]
        )
        
        db.add(prediction)
        
        # Update ECG record status
        ecg_record.status = "completed"
        db.commit()
        db.refresh(ecg_record)
        db.refresh(prediction)
        
        # Return complete analysis
        return ECGAnalysisResponse(
            ecg_record=ecg_record,
            prediction=prediction,
            patient=ecg_record.patient
        )
        
    except Exception as e:
        logger.error(f"Error during ECG analysis: {str(e)}")
        ecg_record.status = "failed"
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"ECG analysis failed: {str(e)}"
        )


@router.post("/upload-and-analyze", response_model=ECGAnalysisResponse)
async def upload_and_analyze_ecg(
    patient_id: int = Form(...),
    file: UploadFile = File(...),
    recording_date: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role(["admin", "doctor", "nurse", "lab_tech"]))
):
    """Upload and immediately analyze ECG file (combined endpoint)"""
    # Upload file
    upload_result = await upload_ecg(patient_id, file, recording_date, db, current_user)
    
    # Analyze
    analysis_result = await analyze_ecg(upload_result.ecg_record_id, db, current_user)
    
    return analysis_result


@router.get("/records/{ecg_record_id}", response_model=ECGAnalysisResponse)
async def get_ecg_record(
    ecg_record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get ECG record with prediction"""
    ecg_record = db.query(ECGRecord).filter(ECGRecord.id == ecg_record_id).first()
    
    if not ecg_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"ECG record with ID {ecg_record_id} not found"
        )
    
    return ECGAnalysisResponse(
        ecg_record=ecg_record,
        prediction=ecg_record.prediction,
        patient=ecg_record.patient
    )


@router.get("/records", response_model=List[ECGAnalysisResponse])
async def list_ecg_records(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List all ECG records with optional status filter"""
    query = db.query(ECGRecord)
    
    if status:
        query = query.filter(ECGRecord.status == status)
    
    ecg_records = query.order_by(ECGRecord.created_at.desc()).offset(skip).limit(limit).all()
    
    return [
        ECGAnalysisResponse(
            ecg_record=record,
            prediction=record.prediction,
            patient=record.patient
        )
        for record in ecg_records
    ]


@router.delete("/records/{ecg_record_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_ecg_record(
    ecg_record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role(["admin", "doctor"]))
):
    """Delete ECG record and associated file"""
    ecg_record = db.query(ECGRecord).filter(ECGRecord.id == ecg_record_id).first()
    
    if not ecg_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"ECG record with ID {ecg_record_id} not found"
        )
    
    
    # Delete database records
    db.delete(ecg_record)
    db.commit()
    
    return None


@router.get("/data/{ecg_record_id}")
async def get_ecg_data(
    ecg_record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get raw ECG data for visualization"""
    import pandas as pd
    import numpy as np
    
    ecg_record = db.query(ECGRecord).filter(ECGRecord.id == ecg_record_id).first()
    
    if not ecg_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"ECG record with ID {ecg_record_id} not found"
        )
        
    if not os.path.exists(ecg_record.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ECG data file not found on server"
        )
        
    try:
        # Read CSV
        df = pd.read_csv(ecg_record.file_path)
        
        # Simple processing to get a single lead for visualization
        # Logic similar to preprocessing but simpler
        data_values = []
        
        # Check columns
        if 'time' in df.columns or 'Time' in df.columns:
            # If we have time column, use it, otherwise generate indices
            df = df.drop(columns=[col for col in df.columns if col.lower() == 'time'])
            
        # Get values
        raw_data = df.values
        
        # Average leads if multiple
        if raw_data.shape[1] > 1:
            data_values = np.mean(raw_data, axis=1).tolist()
        else:
            data_values = raw_data.flatten().tolist()
            
        # Downsample if too large (for frontend performance)
        MAX_POINTS = 5000
        if len(data_values) > MAX_POINTS:
            step = len(data_values) // MAX_POINTS
            data_values = data_values[::step]
            
        return {
            "ecg_record_id": ecg_record_id,
            "sampling_rate": getattr(ecg_record, 'sampling_rate', 100) or 100,
            "data": data_values,
            "length": len(data_values)
        }
        
    except Exception as e:
        logger.error(f"Error reading ECG data: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to read ECG data: {str(e)}"
        )

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import List

from database import get_db
from db.models import Patient, ECGRecord, Prediction
from models.schemas import DashboardStats, ECGAnalysisResponse
from auth import get_current_active_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Get dashboard statistics"""
    # Total counts
    total_patients = db.query(func.count(Patient.id)).scalar()
    total_ecg_records = db.query(func.count(ECGRecord.id)).scalar()
    
    # Today's analyses
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    total_analyses_today = db.query(func.count(ECGRecord.id)).filter(
        ECGRecord.created_at >= today_start
    ).scalar()
    
    # Pending analyses
    pending_analyses = db.query(func.count(ECGRecord.id)).filter(
        ECGRecord.status == "pending"
    ).scalar()
    
    # Recent analyses (last 10)
    recent_records = db.query(ECGRecord).order_by(
        ECGRecord.created_at.desc()
    ).limit(10).all()
    
    recent_analyses = [
        ECGAnalysisResponse(
            ecg_record=record,
            prediction=record.prediction,
            patient=record.patient
        )
        for record in recent_records
    ]
    
    # Class distribution
    class_distribution = {}
    predictions = db.query(Prediction).all()
    for pred in predictions:
        class_name = pred.predicted_class
        class_distribution[class_name] = class_distribution.get(class_name, 0) + 1
    
    return DashboardStats(
        total_patients=total_patients,
        total_ecg_records=total_ecg_records,
        total_analyses_today=total_analyses_today,
        pending_analyses=pending_analyses,
        recent_analyses=recent_analyses,
        class_distribution=class_distribution
    )

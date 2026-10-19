from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from ..schemas.patient import (
    PatientSummary,
    PatientDetail,
    SensorReading,
    TwinState,
    PatientReport,
    CreateReportRequest,
    ReviewReportRequest,
    DoctorRecommendation,
    CreateDoctorTipRequest,
    DailyGlucoseSummary,
)
from ..services.patient_service import (
    get_all_patients,
    get_patient_profile,
    get_patient_readings,
    get_patient_reports,
    create_patient_report,
    review_patient_report,
    get_doctor_tips,
    create_doctor_tip,
    acknowledge_doctor_tip,
    get_patient_daily_summary,
)
from ..services.twin_service import update_twin_state, get_replay_status

router = APIRouter(prefix="/patients", tags=["Patients"])

@router.get("", response_model=List[PatientSummary])
def list_patients():
    """List available synthetic demo patients."""
    return get_all_patients()

@router.get("/{patient_id}", response_model=PatientDetail)
def get_patient(patient_id: str):
    """Return historical EHR patient profile, diagnoses, medications, and labs."""
    patient = get_patient_profile(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")
    return patient

@router.get("/{patient_id}/twin", response_model=TwinState)
def get_patient_twin(patient_id: str):
    """Return current synchronized digital twin state and sensor freshness."""
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Replay session not found for patient {patient_id}")

    as_of_dt = datetime.fromisoformat(status["current_time"])
    state = update_twin_state(patient_id, as_of_dt)
    return state

@router.get("/{patient_id}/readings", response_model=List[SensorReading])
def get_readings(
    patient_id: str,
    limit: int = Query(default=120, le=500),
    signal_type: Optional[str] = None
):
    """Return timestamped glucose and wearable sensor data up to current replay position."""
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    as_of_iso = status["current_time"]
    return get_patient_readings(patient_id, as_of_iso, limit=limit, signal_type=signal_type)

@router.get("/{patient_id}/reports", response_model=List[PatientReport])
def list_patient_reports(patient_id: str, limit: int = 50):
    """Return historical diagnostic reports for this specific patient."""
    return get_patient_reports(patient_id, limit=limit)

@router.post("/{patient_id}/reports", response_model=PatientReport)
def add_patient_report(patient_id: str, payload: CreateReportRequest):
    """Save a newly generated model report for this patient."""
    return create_patient_report(
        patient_id=patient_id,
        title=payload.title,
        glucose_level=payload.glucose_level,
        risk_score=payload.risk_score,
        risk_category=payload.risk_category,
        hba1c=payload.hba1c,
        findings=payload.findings,
        recommendations=payload.recommendations,
        generated_by=payload.generated_by or "patient"
    )

@router.post("/reports/{report_id}/review")
def review_report(report_id: str, payload: ReviewReportRequest):
    """Clinician reviews and leaves notes on a patient report."""
    success = review_patient_report(report_id, payload.doctor_notes)
    if not success:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"status": "success", "report_id": report_id}

@router.get("/{patient_id}/doctor-tips", response_model=List[DoctorRecommendation])
def list_doctor_tips(patient_id: str):
    """Return doctor tips and tricks prescribed to bring sugar levels down."""
    return get_doctor_tips(patient_id)

@router.post("/{patient_id}/doctor-tips", response_model=DoctorRecommendation)
def add_doctor_tip(patient_id: str, payload: CreateDoctorTipRequest):
    """Doctor prescribes a specific tip or trick to lower the patient's glucose."""
    return create_doctor_tip(
        patient_id=patient_id,
        title=payload.title,
        tip_text=payload.tip_text,
        category=payload.category,
        action_type=payload.action_type,
        doctor_name=payload.doctor_name or "Dr. Sharma"
    )

@router.post("/doctor-tips/{tip_id}/acknowledge")
def ack_doctor_tip(tip_id: int):
    """Patient acknowledges doctor tip."""
    success = acknowledge_doctor_tip(tip_id)
    if not success:
        raise HTTPException(status_code=404, detail="Tip not found")
    return {"status": "success", "tip_id": tip_id}

@router.get("/{patient_id}/daily-summary", response_model=List[DailyGlucoseSummary])
def get_daily_summary(patient_id: str):
    """Returns day-by-day sugar, average glucose, min/max, and TIR metrics for doctor monitoring."""
    return get_patient_daily_summary(patient_id)


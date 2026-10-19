import json
from datetime import datetime
from typing import List, Dict, Any, Optional, Union
from fastapi import APIRouter, HTTPException, Query, Body
from ..schemas.patient import (
    PredictionResponse,
    PredictionRecord,
    ScenarioRequest,
    ScenarioResult,
    ModelMetricsResponse,
    DataQualityStatus
)
from ..schemas.agent import (
    OrchestratorResult,
    AgentAuditLog,
    MealEventInput,
    PatientIntakeRequest,
    IntakeVerificationResult,
    MultilingualIntakePayload,
    MultilingualIntakeResult,
    IntakeConfirmationRequest,
    MultilingualSummaryResponse
)
from ..agents.orchestrator import GlucoTwinOrchestrator
from ..services.twin_service import get_replay_status, simulate_scenario
from ..services.audit_service import get_predictions_history, get_agent_audit_logs
from ..ml.icmr_data import (
    ICMR_STATE_PREVALENCE,
    ICMR_AGE_GROUP_PREVALENCE,
    COMMON_INDIAN_MEALS
)
from ..config import ARTIFACTS_DIR, MODELS_DIR

router = APIRouter(tags=["Predictions & AI Agents"])
orchestrator = GlucoTwinOrchestrator()

@router.post("/patients/{patient_id}/predict", response_model=PredictionResponse)
def trigger_prediction(
    patient_id: str,
    meal_event: Optional[MealEventInput] = Body(default=None)
):
    """
    Calculates and persists risk prediction powered by the GlucoTwin Multi-Agent Orchestrator.
    Optionally accepts a user-entered meal or planned action, verifies it against ICMR categories,
    and returns 120-minute excursion probability, data quality flags, top SHAP features, and forecast curve.
    """
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    as_of_dt = datetime.fromisoformat(status["current_time"])
    orch_result = orchestrator.run_pipeline(
        patient_id=patient_id,
        as_of_dt=as_of_dt,
        meal_event=meal_event,
        include_summary=True
    )

    dq = orch_result.data_quality
    pred = orch_result.prediction
    exp = orch_result.explanation

    top_features = [
        {
            "feature_name": f.feature_name,
            "label": f.label,
            "value": f.value,
            "impact": f.impact,
            "direction": f.direction,
            "description": f.description
        }
        for f in exp.top_features
    ]

    return {
        "patient_id": patient_id,
        "event": pred.get("event", "glucose_above_180_mg_dl"),
        "horizon_minutes": pred.get("horizon_minutes", 120),
        "probability": pred.get("probability"),
        "prediction_status": pred.get("prediction_status", "success"),
        "as_of": pred.get("as_of"),
        "model_version": pred.get("model_version", "v2.0.0-prod"),
        "data_quality": {
            "glucose_available": dq.glucose_available,
            "wearable_available": dq.wearable_available,
            "stale_inputs": dq.stale_inputs,
            "missing_features": dq.missing_features
        },
        "top_features": top_features,
        "forecast_trajectory": pred.get("forecast_trajectory", [])
    }

@router.post("/patients/{patient_id}/intake", response_model=Union[MultilingualIntakeResult, OrchestratorResult])
def submit_patient_intake(
    patient_id: str,
    payload: Dict[str, Any] = Body(...)
):
    """
    Multilingual conversational intake or structured meal entry.
    If conversational speech/text is provided, Agent 1 & 2 extract entities,
    estimate nutrition, and generate a localized patient confirmation prompt.
    If structured meal event is provided, directly executes verification & pipeline.
    """
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    as_of_dt = datetime.fromisoformat(status["current_time"])

    # Check if conversational voice / text input
    if "spoken_or_written_text" in payload and not payload.get("meal_event"):
        intake_payload = MultilingualIntakePayload(**payload)
        return orchestrator.run_multilingual_intake(patient_id, intake_payload)

    # Otherwise structured clinical intake request
    intake_req = PatientIntakeRequest(**payload)
    return orchestrator.run_pipeline(
        patient_id=patient_id,
        as_of_dt=as_of_dt,
        meal_event=intake_req.meal_event,
        include_summary=True
    )

@router.post("/patients/{patient_id}/intake/confirm", response_model=OrchestratorResult)
def confirm_patient_intake(
    patient_id: str,
    confirmation: IntakeConfirmationRequest
):
    """
    Patient confirms or corrects the normalized intake.
    Updates the digital twin, calculates postprandial appearance flux,
    triggers calibrated XGBoost prediction, and returns localized patient & clinician summaries.
    """
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    as_of_dt = datetime.fromisoformat(status["current_time"])
    return orchestrator.confirm_patient_intake(patient_id, confirmation, as_of_dt)

@router.post("/patients/{patient_id}/agents/run", response_model=OrchestratorResult)
def run_agent_pipeline(
    patient_id: str,
    intake_req: Optional[PatientIntakeRequest] = Body(default=None)
):
    """
    Executes the complete multi-agent workflow:
    Intake/ICMR Verification -> Data Quality -> Digital Twin -> Prediction -> Explanation -> Clinical Summary.
    Returns structured results and step-by-step audit trace.
    """
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    as_of_dt = datetime.fromisoformat(status["current_time"])
    meal_event = intake_req.meal_event if intake_req else None
    return orchestrator.run_pipeline(
        patient_id=patient_id,
        as_of_dt=as_of_dt,
        meal_event=meal_event,
        include_summary=True
    )

@router.get("/icmr/benchmarks")
def get_icmr_benchmarks():
    """
    Returns epidemiological benchmarks from the ICMR-INDIAB National Survey
    and NFHS-5 calibration tables.
    """
    return {
        "study": "The Indian Council of Medical Research-India Diabetes (ICMR-INDIAB) Study",
        "sample_size": 113043,
        "coverage": "31 States & Union Territories of India (Phase I-V)",
        "methodology": "3-stage stratified design in Urban areas (Wards-CEBs-Households) and 2-stage in Rural areas (Villages-Households)",
        "urban_rural_disparity": "Urban prevalence: 10-28% vs Rural prevalence: 4-23%",
        "state_prevalences": ICMR_STATE_PREVALENCE,
        "age_stratified_rates": ICMR_AGE_GROUP_PREVALENCE,
        "asian_indian_bmi_guidelines": {
            "underweight": "< 18.5 kg/m²",
            "normal": "18.5 - 22.9 kg/m²",
            "overweight": "23.0 - 24.9 kg/m² (elevated risk cutoff)",
            "obese": ">= 25.0 kg/m²"
        },
        "common_indian_meals_reference": COMMON_INDIAN_MEALS
    }

@router.get("/patients/{patient_id}/predictions", response_model=List[PredictionRecord])
def get_patient_predictions(patient_id: str, limit: int = 50):
    """Return historical predictions audit trail with verified prospective outcomes."""
    return get_predictions_history(patient_id, limit=limit)

@router.get("/patients/{patient_id}/audit-logs", response_model=List[AgentAuditLog])
def get_audit_trail(patient_id: str, limit: int = 50):
    """Return AI Agent execution logs and timing traces."""
    return get_agent_audit_logs(patient_id, limit=limit)

@router.post("/patients/{patient_id}/scenarios/simulate", response_model=ScenarioResult)
def simulate_patient_scenario(patient_id: str, req: ScenarioRequest):
    """Hypothetical What-If scenario simulation."""
    try:
        return simulate_scenario(patient_id, req.scenario_type, req.intensity)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.get("/model/metrics", response_model=ModelMetricsResponse)
def get_metrics():
    """Return model evaluation metrics on held-out test split and model card metadata."""
    for p in [ARTIFACTS_DIR / "metrics.json", MODELS_DIR / "metrics.json"]:
        if p.exists():
            with open(p, "r") as f:
                return json.load(f)

    raise HTTPException(status_code=404, detail="Model metrics artifact not found. Please run training pipeline.")

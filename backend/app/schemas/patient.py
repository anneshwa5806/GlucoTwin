from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class DataQualityStatus(BaseModel):
    glucose_available: bool = True
    wearable_available: bool = True
    stale_inputs: List[str] = Field(default_factory=list)
    missing_features: List[str] = Field(default_factory=list)

class ClinicalRecord(BaseModel):
    id: Optional[int] = None
    patient_id: str
    category: str  # 'diagnosis', 'lab', 'medication', 'vital'
    name: str
    value: str
    unit: Optional[str] = None
    recorded_at: Optional[str] = None
    notes: Optional[str] = None

class PatientSummary(BaseModel):
    id: str
    name: str
    age: int
    gender: str
    cohort_type: str
    diagnosis_summary: str
    description: str
    avatar_color: str
    # ICMR-INDIAB Demographic Stratification
    state: Optional[str] = "Tamil Nadu"
    setting: Optional[str] = "Urban"
    asian_bmi_category: Optional[str] = None
    icmr_prior: Optional[float] = None
    preferred_language: Optional[str] = "en"

class PatientDetail(PatientSummary):
    clinical_records: List[ClinicalRecord] = Field(default_factory=list)
    baseline_hba1c: Optional[float] = None
    baseline_egfr: Optional[float] = None
    baseline_bmi: Optional[float] = None
    waist_circumference_cm: Optional[float] = None
    has_hypertension: Optional[bool] = True

class SensorReading(BaseModel):
    id: Optional[int] = None
    patient_id: str
    timestamp: str
    signal_type: str  # 'cgm', 'heart_rate', 'steps', 'hrv', 'sleep'
    value: float
    unit: Optional[str] = None
    is_simulated: int = 1

class TwinState(BaseModel):
    patient_id: str
    current_timestamp: str
    latest_glucose: Optional[float] = None
    latest_hr: Optional[float] = None
    latest_steps: Optional[float] = None
    rate_of_change: Optional[float] = None  # mg/dL per 15 min
    risk_score: Optional[float] = None  # 0.0 to 1.0 probability
    risk_category: str = "Low"  # Low, Moderate, Elevated, High, Unknown
    twin_status: str = "synced"  # synced, stale, evaluating
    data_freshness_minutes: int = 0
    sensor_status: Dict[str, str] = Field(default_factory=dict)
    updated_at: str

class PredictionResponse(BaseModel):
    patient_id: str
    event: str = "glucose_above_180_mg_dl"
    horizon_minutes: int = 120
    probability: Optional[float] = None
    prediction_status: str = "success"
    as_of: Optional[str] = None
    model_version: Optional[str] = None
    data_quality: DataQualityStatus
    top_features: Optional[List[Dict[str, Any]]] = None
    forecast_trajectory: Optional[List[Dict[str, Any]]] = None

class PredictionRecord(BaseModel):
    id: int
    patient_id: str
    prediction_timestamp: str
    horizon_minutes: int = 120
    probability: float
    predicted_event: str
    model_version: str
    top_features: List[Dict[str, Any]] = Field(default_factory=list)
    actual_outcome: Optional[int] = None
    outcome_verified: int = 0
    peak_glucose_in_window: Optional[float] = None
    created_at: str

class ReplayStatus(BaseModel):
    patient_id: str
    current_time: str
    start_time: str
    end_time: str
    is_active: bool
    speed_multiplier: int
    total_streamed: int
    progress_percent: float

class ScenarioRequest(BaseModel):
    scenario_type: str  # 'carb_snack_30g', 'carb_meal_60g', 'walk_30m', 'missed_medication'
    custom_label: Optional[str] = None
    intensity: float = 1.0

class ScenarioResult(BaseModel):
    scenario_type: str
    scenario_label: str
    baseline_trajectory: List[Dict[str, Any]]
    hypothetical_trajectory: List[Dict[str, Any]]
    baseline_risk: float
    hypothetical_risk: float
    delta_risk: float
    summary: str
    disclaimer: str

class ModelMetricsResponse(BaseModel):
    model_name: str
    model_version: str
    target: str
    horizon_minutes: int
    split_strategy: str
    train_samples: int
    test_samples: int
    test_prevalence: float
    baseline_roc_auc: float
    xgb_roc_auc: float
    xgb_pr_auc: float
    xgb_brier_score: float
    xgb_precision: float
    xgb_recall: float
    xgb_f1: float
    confusion_matrix: Dict[str, int]
    calibration_curve: List[Dict[str, float]]
    feature_importances: List[Dict[str, Any]]
    limitations: List[str]
    provenance_note: str

class PatientReport(BaseModel):
    id: Optional[int] = None
    report_id: str
    patient_id: str
    generated_by: str = "patient"
    title: str
    glucose_level: Optional[float] = None
    risk_score: Optional[float] = None
    risk_category: Optional[str] = None
    hba1c: Optional[float] = None
    findings: Optional[str] = None
    recommendations: List[str] = Field(default_factory=list)
    doctor_notes: Optional[str] = None
    doctor_reviewed: int = 0
    created_at: str

class CreateReportRequest(BaseModel):
    title: str = "Glycemic Risk Assessment"
    glucose_level: Optional[float] = None
    risk_score: Optional[float] = None
    risk_category: Optional[str] = None
    hba1c: Optional[float] = None
    findings: Optional[str] = None
    recommendations: Optional[List[str]] = None
    generated_by: Optional[str] = "patient"

class ReviewReportRequest(BaseModel):
    doctor_notes: str

class DoctorRecommendation(BaseModel):
    id: Optional[int] = None
    patient_id: str
    doctor_name: str = "Dr. Sharma"
    category: str = "Diet"
    title: str
    tip_text: str
    action_type: str = "immediate_action"
    is_acknowledged: int = 0
    created_at: str

class CreateDoctorTipRequest(BaseModel):
    category: str = "Diet"
    title: str
    tip_text: str
    action_type: str = "immediate_action"
    doctor_name: Optional[str] = "Dr. Sharma"

class DailyGlucoseSummary(BaseModel):
    date: str
    avg_glucose: float
    min_glucose: float
    max_glucose: float
    fasting_glucose: Optional[float] = None
    postprandial_glucose: Optional[float] = None
    time_in_range_pct: float
    status: str
    readings_count: int
    meals_count: int = 0


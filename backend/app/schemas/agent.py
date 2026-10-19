from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class DataQualityFlag(BaseModel):
    code: str
    severity: str  # "info", "warning", "critical"
    message: str
    field: Optional[str] = None

class DataQualityResult(BaseModel):
    patient_id: str
    timestamp: str
    is_valid: bool = True
    glucose_available: bool = True
    wearable_available: bool = True
    sensor_freshness_minutes: int = 0
    stale_inputs: List[str] = Field(default_factory=list)
    missing_features: List[str] = Field(default_factory=list)
    flags: List[DataQualityFlag] = Field(default_factory=list)
    cgm_readings_count: int = 0
    hr_readings_count: int = 0
    steps_count: int = 0

class MealEventInput(BaseModel):
    meal_description: str = Field(description="Description of the food items consumed (e.g. '2 Rotis + Dal', 'White Rice + Sambar')")
    carbs_grams: Optional[float] = Field(default=None, description="Carbohydrate amount in grams (auto-estimated if null)")
    minutes_ago: int = Field(default=30, ge=0, le=480, description="Minutes elapsed since the meal")
    meal_type: str = Field(default="meal", description="'breakfast', 'lunch', 'dinner', 'snack'")

class ICMRDemographicProfile(BaseModel):
    state: str
    setting: str  # "Urban", "Rural"
    gender: str
    age: float
    age_bracket: str  # "20-29", "30-39", ..., "80+"
    state_setting_prevalence_pct: float
    age_sex_prevalence_pct: float
    asian_bmi_category: str
    is_asian_bmi_elevated: bool
    has_abdominal_obesity: bool
    has_hypertension: bool
    icmr_prior_probability: float
    source: str = "ICMR-INDIAB Survey & NFHS-5 Calibration"

class IntakeVerificationResult(BaseModel):
    status: str  # "verified", "flagged"
    patient_id: str
    timestamp: str
    meal_verified: bool
    meal_summary: Optional[str] = None
    estimated_carbs: float = 0.0
    postprandial_flux: float = 0.0
    icmr_profile: ICMRDemographicProfile
    verification_flags: List[DataQualityFlag] = Field(default_factory=list)

class PatientIntakeRequest(BaseModel):
    meal_event: Optional[MealEventInput] = None
    activity_description: Optional[str] = None
    waist_circumference_cm: Optional[float] = None
    recent_bp_systolic: Optional[float] = None
    recent_bp_diastolic: Optional[float] = None

class SHAPFeatureContribution(BaseModel):
    feature_name: str
    label: str
    value: float
    impact: float
    direction: str  # "elevates", "protective", "neutral"
    description: str

class ExplanationResult(BaseModel):
    patient_id: str
    prediction_timestamp: str
    probability: float
    base_value: float = 0.5
    top_features: List[SHAPFeatureContribution] = Field(default_factory=list)
    ai_explanation: Optional[str] = None
    interpretation_notes: str = (
        "SHAP values quantify statistical feature attribution in the XGBoost decision trees. "
        "They do not imply direct biological or pharmacodynamic causation."
    )

class ClinicalSummaryResponse(BaseModel):
    patient_id: str
    timestamp: str
    risk_level: str
    risk_probability: float
    executive_summary: str
    key_findings: List[str] = Field(default_factory=list)
    contributing_factors: List[str] = Field(default_factory=list)
    data_quality_warnings: List[str] = Field(default_factory=list)
    icmr_epidemiological_context: Optional[str] = None
    uncertainty_level: str = "Low"
    llm_provider: str = "Groq Llama (LPU Ultra-Fast)"
    source_references: List[str] = Field(default_factory=list)
    disclaimer: str = (
        "RESEARCH & DECISION-SUPPORT DEMO ONLY. Not an FDA-approved medical device. "
        "No autonomous medical diagnoses or treatment recommendations are provided. "
        "All patient management remains the sole responsibility of the licensed clinician."
    )

class AgentAuditLog(BaseModel):
    event_id: str
    patient_id: str
    timestamp: str
    agent_name: str
    action: str
    status: str
    input_summary: Optional[str] = None
    output_summary: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    latency_ms: float = 0.0

class CanonicalMealItem(BaseModel):
    canonical_food: str = Field(description="Canonical food key, e.g. 'roti', 'rice', 'dal', 'sambar'")
    name_localized: Optional[str] = Field(default=None, description="Localized name in patient's script, e.g. 'ভাত', 'रोटी'")
    quantity: float = Field(default=1.0, description="Quantity consumed")
    unit: str = Field(default="piece", description="Measurement unit: 'piece', 'bowl', 'plate', 'cup'")
    carbs_per_unit_grams: float = Field(default=15.0, description="Baseline carbs in grams per unit")
    estimated_carbs_grams: float = Field(default=15.0, description="Total carbs for this quantity")

class MultilingualIntakePayload(BaseModel):
    language: str = Field(default="auto", description="ISO code, e.g. 'bn', 'hi', 'ta', 'te', 'mr', 'gu', 'en', 'auto'")
    spoken_or_written_text: Optional[str] = Field(default=None, description="Raw transcription or typed text")
    meal_event: Optional[MealEventInput] = Field(default=None, description="Direct meal event if entered via structured UI")
    portion_size: Optional[str] = Field(default=None, description="'small', 'medium', 'large'")
    minutes_ago: Optional[int] = Field(default=None, description="Explicit minutes elapsed if selected visually")

class MultilingualIntakeResult(BaseModel):
    intake_id: str
    detected_language: str
    language_name: str
    confidence: float
    original_text: str
    english_translation: Optional[str] = None
    provider: Optional[str] = "sarvam_ai"
    intent: str = "meal_report"
    meal_items: List[CanonicalMealItem] = Field(default_factory=list)
    time_since_meal_minutes: int = 30
    reported_carbohydrate_grams: Optional[float] = None
    estimated_carbohydrate_grams: float = 0.0
    portion_size: str = "medium"
    uncertain_fields: List[str] = Field(default_factory=list)
    requires_confirmation: bool = True
    confirmation_prompt_localized: str
    confirmation_prompt_spoken: str
    status: str = "awaiting_confirmation"

class IntakeConfirmationRequest(BaseModel):
    intake_id: str
    is_confirmed: bool = True
    corrected_items: Optional[List[CanonicalMealItem]] = None
    corrected_carbs_grams: Optional[float] = None
    corrected_minutes_ago: Optional[int] = None
    corrected_portion_size: Optional[str] = None

class MultilingualSummaryResponse(BaseModel):
    language: str
    language_name: str
    patient_message: str
    spoken_message: str
    clinician_summary: str
    prediction_status: str = "available"
    risk_probability: Optional[float] = None
    risk_level: str = "Low"
    important_caveats: List[str] = Field(default_factory=list)
    requires_clinician_review: bool = True
    audio_base64: Optional[str] = None

class LanguageInfo(BaseModel):
    code: str
    bcp47: str
    name: str
    native_name: str
    script: str
    sample_phrase: str
    greeting: str
    voice_supported: bool = True
    stt_supported: bool = True

class LanguageDetectionResponse(BaseModel):
    detected_language: str
    language_name: str
    native_name: str
    script: str
    confidence: float
    is_code_switched: bool = False
    details: Dict[str, Any] = Field(default_factory=dict)

class SpeechTranscriptionResponse(BaseModel):
    text: str
    english_translation: Optional[str] = None
    detected_language: str
    confidence: float
    provider: str
    duration_seconds: Optional[float] = None

class SpeechSynthesisRequest(BaseModel):
    text: str
    language: str = "en"
    voice_gender: str = "female"

class SpeechSynthesisResponse(BaseModel):
    audio_base64: Optional[str] = None
    mime_type: str = "audio/wav"
    language: str
    synthesized_text: str
    provider: str

class OrchestratorResult(BaseModel):
    event_id: str
    patient_id: str
    timestamp: str
    ai_engine: str = "Groq Llama 3.3 (LPU Ultra-Fast)"
    data_quality: DataQualityResult
    twin_state: Dict[str, Any]
    prediction: Dict[str, Any]
    ai_prediction_insights: Optional[Dict[str, Any]] = None
    explanation: ExplanationResult
    clinical_summary: Optional[ClinicalSummaryResponse] = None
    multilingual_summary: Optional[MultilingualSummaryResponse] = None
    multilingual_intake: Optional[MultilingualIntakeResult] = None
    intake_verification: Optional[IntakeVerificationResult] = None
    icmr_profile: Optional[ICMRDemographicProfile] = None
    audit_trail: List[AgentAuditLog] = Field(default_factory=list)
    total_latency_ms: float = 0.0

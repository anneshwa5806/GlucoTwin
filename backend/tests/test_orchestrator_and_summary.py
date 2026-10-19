import pytest
from datetime import datetime
from app.agents.orchestrator import GlucoTwinOrchestrator
from app.agents.clinical_summary import ClinicalSummaryAgent
from app.schemas.agent import MealEventInput

def test_orchestrator_pipeline_end_to_end():
    orch = GlucoTwinOrchestrator()
    as_of = datetime(2026, 10, 14, 12, 30, 0)

    result = orch.run_pipeline("GT-0001", as_of, include_summary=True)
    assert result.patient_id == "GT-0001"
    assert result.data_quality is not None
    assert result.twin_state is not None
    assert result.prediction is not None
    assert result.explanation is not None
    assert result.clinical_summary is not None
    assert result.icmr_profile is not None
    assert result.icmr_profile.state == "Tamil Nadu"
    assert len(result.audit_trail) >= 4
    assert result.total_latency_ms > 0

    # Test clinical safety constraint
    summary_text = result.clinical_summary.executive_summary.lower()
    assert "units of insulin" not in summary_text
    assert "mg dose" not in summary_text
    assert "disclaimer" in result.clinical_summary.model_dump()

def test_orchestrator_with_meal_intake():
    orch = GlucoTwinOrchestrator()
    as_of = datetime(2026, 10, 14, 13, 0, 0)
    meal = MealEventInput(
        meal_description="White Rice + Sambar + Curd",
        carbs_grams=70.0,
        minutes_ago=25,
        meal_type="lunch"
    )

    result = orch.run_pipeline("GT-0001", as_of, meal_event=meal, include_summary=True)
    assert result.intake_verification is not None
    assert result.intake_verification.meal_verified is True
    assert result.intake_verification.estimated_carbs == 70.0
    assert result.intake_verification.postprandial_flux > 0
    assert result.prediction["probability"] is not None
    assert any("Rice" in f or "Meal" in f for f in [feat.label for feat in result.explanation.top_features] + result.clinical_summary.key_findings)

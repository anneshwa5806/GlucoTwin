import pytest
from datetime import datetime, timedelta
from app.agents.data_quality import DataQualityAgent
from app.schemas.agent import MealEventInput

def test_data_quality_valid_stream():
    agent = DataQualityAgent()
    now = datetime(2026, 10, 16, 12, 0, 0)
    cgm_records = [
        {"timestamp": (now - timedelta(minutes=5 * i)).isoformat(), "value": 120.0 + i}
        for i in range(12)
    ]
    hr_records = [
        {"timestamp": (now - timedelta(minutes=5 * i)).isoformat(), "value": 72.0}
        for i in range(12)
    ]

    result = agent.validate("GT-0001", now, cgm_records, hr_records)
    assert result.is_valid is True
    assert result.glucose_available is True
    assert result.wearable_available is True
    assert result.sensor_freshness_minutes == 0

def test_data_quality_empty_stream():
    agent = DataQualityAgent()
    now = datetime(2026, 10, 16, 12, 0, 0)
    result = agent.validate("GT-0001", now, [])
    assert result.is_valid is False
    assert result.glucose_available is False
    assert "cgm" in result.missing_features
    assert any(f.code == "CGM_UNAVAILABLE" for f in result.flags)

def test_data_quality_stale_and_out_of_bounds():
    agent = DataQualityAgent(min_valid_glucose=40.0, max_valid_glucose=400.0)
    now = datetime(2026, 10, 16, 12, 0, 0)
    cgm_records = [
        {"timestamp": (now - timedelta(minutes=45)).isoformat(), "value": 130.0},
        {"timestamp": (now - timedelta(minutes=50)).isoformat(), "value": 650.0}
    ]
    result = agent.validate("GT-0001", now, cgm_records)
    assert result.sensor_freshness_minutes == 45
    assert any("cgm_stale" in s for s in result.stale_inputs)
    assert any(f.code == "SENSOR_OUT_OF_BOUNDS" for f in result.flags)

def test_validate_intake_event_icmr_and_meal():
    agent = DataQualityAgent()
    meta = {
        "id": "GT-0001",
        "name": "Elena Rostova",
        "state": "Tamil Nadu",
        "setting": "Urban",
        "gender": "Female",
        "age": 58.0,
        "bmi": 28.5,
        "waist_cm": 92.0,
        "has_hypertension": True
    }
    meal = MealEventInput(
        meal_description="2 Rotis with Dal and Sabzi",
        carbs_grams=45.0,
        minutes_ago=30
    )

    intake_res = agent.validate_intake_event("GT-0001", meta, meal)
    assert intake_res.meal_verified is True
    assert intake_res.estimated_carbs == 45.0
    assert intake_res.postprandial_flux > 0
    assert intake_res.icmr_profile.state == "Tamil Nadu"
    assert intake_res.icmr_profile.setting == "Urban"
    assert intake_res.icmr_profile.is_asian_bmi_elevated is True
    assert intake_res.icmr_profile.icmr_prior_probability > 0

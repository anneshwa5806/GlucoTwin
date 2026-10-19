import pytest
from datetime import datetime, timedelta
import pandas as pd
import numpy as np

from app.ml.features import FEATURE_NAMES, extract_features_at_time
from app.agents.digital_twin import DigitalTwinAgent
from app.ml.icmr_data import calculate_icmr_prior, get_asian_bmi_category

def test_extract_features_causality_and_icmr():
    now = datetime(2026, 10, 16, 14, 0, 0)
    meta = {
        "age": 55, "gender": "Female", "state": "Tamil Nadu", "setting": "Urban",
        "is_t2d": 1.0, "hba1c": 8.0, "bmi": 30.0, "egfr": 75.0, "has_hypertension": True, "waist_cm": 92.0
    }

    times = [now - timedelta(minutes=5 * i) for i in range(15)]
    cgm_df = pd.DataFrame({
        "timestamp": times,
        "value": [150.0 + i * 2 for i in range(15)]
    })
    hr_df = pd.DataFrame({
        "timestamp": times,
        "value": [75.0 for _ in range(15)]
    })
    steps_df = pd.DataFrame({
        "timestamp": times,
        "value": [20.0 for _ in range(15)]
    })

    meal = {"carbs_grams": 55.0, "minutes_ago": 35}

    vec, feat_dict, quality = extract_features_at_time("GT-0001", now, meta, cgm_df, hr_df, steps_df, meal_event=meal)
    assert vec is not None
    assert vec.shape == (1, len(FEATURE_NAMES))
    assert feat_dict["glucose_current"] == 150.0
    assert "icmr_prior_prevalence" in feat_dict
    assert feat_dict["is_urban"] == 1.0
    assert feat_dict["asian_bmi_elevated"] == 1.0
    assert feat_dict["last_meal_carbs"] == 55.0
    assert feat_dict["postprandial_flux_estimate"] > 0
    assert quality["glucose_available"] is True

def test_digital_twin_agent_fetch():
    agent = DigitalTwinAgent()
    meta = agent.fetch_patient_meta("GT-0001")
    assert meta["id"] == "GT-0001"
    assert "hba1c" in meta
    assert meta["state"] == "Tamil Nadu"
    assert meta["setting"] == "Urban"
    assert meta["icmr_prior_probability"] > 0

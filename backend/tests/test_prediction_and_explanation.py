import pytest
from datetime import datetime
import numpy as np

from app.agents.prediction import PredictionAgent
from app.agents.explanation import ExplanationAgent
from app.ml.features import FEATURE_NAMES

def test_prediction_agent_inference():
    pred_agent = PredictionAgent()
    now = datetime(2026, 10, 16, 12, 0, 0)
    
    # Fake feature dict and vector
    feat_dict = {f: 1.0 for f in FEATURE_NAMES}
    feat_dict["glucose_current"] = 165.0
    feat_dict["glucose_slope_15"] = 0.5
    feat_dict["baseline_hba1c"] = 8.5
    vec = np.array([[feat_dict[f] for f in FEATURE_NAMES]], dtype=np.float32)

    pred = pred_agent.predict("GT-0001", now, vec, feat_dict, persist=False)
    assert pred["prediction_status"] == "success"
    assert pred["probability"] is not None
    assert 0.0 <= pred["probability"] <= 1.0
    assert len(pred["forecast_trajectory"]) > 0
    assert pred["horizon_minutes"] == 120

def test_explanation_agent_shap():
    pred_agent = PredictionAgent()
    exp_agent = ExplanationAgent()
    now = datetime(2026, 10, 16, 12, 0, 0)

    feat_dict = {f: 1.0 for f in FEATURE_NAMES}
    feat_dict["glucose_current"] = 175.0
    feat_dict["baseline_hba1c"] = 8.6
    vec = np.array([[feat_dict[f] for f in FEATURE_NAMES]], dtype=np.float32)

    model_art = pred_agent.get_model()
    exp = exp_agent.explain("GT-0001", now.isoformat(), 0.75, vec, feat_dict, model_art, top_k=5)

    assert exp.patient_id == "GT-0001"
    assert len(exp.top_features) <= 5
    assert all(hasattr(f, "impact") for f in exp.top_features)
    assert "biological" in exp.interpretation_notes.lower()

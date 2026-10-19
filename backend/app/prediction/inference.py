"""
Compatibility shim redirecting legacy prediction inference calls
to app.agents.prediction and app.agents.explanation.
"""
from datetime import datetime
from typing import Dict, Any, Tuple, Optional
import numpy as np

from ..agents.prediction import PredictionAgent
from ..agents.digital_twin import DigitalTwinAgent
from ..agents.explanation import ExplanationAgent

_pred_agent = PredictionAgent()
_twin_agent = DigitalTwinAgent()
_exp_agent = ExplanationAgent()

def get_model():
    return _pred_agent.get_model()

def extract_features_for_patient_at_time(patient_id: str, as_of_dt: datetime) -> Tuple[Optional[np.ndarray], Dict[str, Any], Dict[str, Any]]:
    return _twin_agent.compute_features(patient_id, as_of_dt)

def predict_patient_risk(patient_id: str, as_of_dt: datetime) -> Dict[str, Any]:
    vec, feat_dict, quality = _twin_agent.compute_features(patient_id, as_of_dt)
    if vec is None:
        return {
            "patient_id": patient_id,
            "event": "glucose_above_180_mg_dl",
            "horizon_minutes": 120,
            "probability": None,
            "prediction_status": "stale_data" if quality.get("stale_inputs") else "awaiting_data",
            "as_of": as_of_dt.isoformat(),
            "model_version": "v2.0.0-prod",
            "data_quality": quality,
            "top_features": [],
            "forecast_trajectory": []
        }

    pred = _pred_agent.predict(patient_id, as_of_dt, vec, feat_dict, persist=False)
    prob = pred.get("probability", 0.0) or 0.0
    exp = _exp_agent.explain(patient_id, as_of_dt.isoformat(), prob, vec, feat_dict, _pred_agent.get_model())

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
        "horizon_minutes": 120,
        "probability": pred.get("probability"),
        "prediction_status": pred.get("prediction_status", "success"),
        "as_of": as_of_dt.isoformat(),
        "model_version": pred.get("model_version", "v2.0.0-prod"),
        "data_quality": quality,
        "top_features": top_features,
        "forecast_trajectory": pred.get("forecast_trajectory", [])
    }

import os
import json
import joblib
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from ..config import ARTIFACTS_DIR, MODELS_DIR
from ..db.database import get_db_connection
from ..llm.groq_service import groq_llama_service

class PredictionAgent:
    """
    Prediction Agent:
    Executes the trained XGBoost model pipeline and combines it with Groq Llama
    to generate calibrated risk probability, agentic predictive narrative,
    prospective forecast trajectory, and clinical excursion alerts.
    """
    NAME = "PredictionAgent"

    def __init__(self):
        self._model_cache = None
        self.groq_service = groq_llama_service

    def get_model(self):
        if self._model_cache is not None:
            return self._model_cache

        # Check ARTIFACTS_DIR first, then MODELS_DIR
        for p in [ARTIFACTS_DIR / "xgb_model.joblib", MODELS_DIR / "xgb_model.joblib"]:
            if p.exists():
                try:
                    self._model_cache = joblib.load(p)
                    return self._model_cache
                except Exception as e:
                    print(f"Warning: Failed loading model from {p}: {e}")

        return None

    def predict(
        self,
        patient_id: str,
        as_of_dt: datetime,
        feature_vector: np.ndarray,
        feature_dict: Dict[str, float],
        persist: bool = True
    ) -> Dict[str, Any]:
        model_artifact = self.get_model()
        if model_artifact is None:
            return {
                "patient_id": patient_id,
                "event": "glucose_above_180_mg_dl",
                "horizon_minutes": 120,
                "probability": None,
                "prediction_status": "model_not_found",
                "as_of": as_of_dt.isoformat(),
                "model_version": None,
                "forecast_trajectory": []
            }

        model = model_artifact["model"]
        version = model_artifact.get("model_version", "v2.0.0-prod")

        # XGBoost inference
        probs = model.predict_proba(feature_vector)[0]
        prob_risk = float(probs[1])

        # Generate 120-minute trajectory forecast with confidence interval
        curr_g = float(feature_dict.get("glucose_current", 120.0))
        slope_15 = float(feature_dict.get("glucose_slope_15", 0.0))
        
        forecast_trajectory = []
        for m in range(0, 130, 10):
            t_forecast = as_of_dt + timedelta(minutes=m)
            decay_factor = np.exp(-m / 45.0)
            trend_component = (slope_15 * 15.0) * (1.0 - decay_factor) * 1.3
            projected_glucose = curr_g + trend_component

            # Uncertainty expands with time and risk level
            ci_spread = 6.0 + (m / 120.0) * 24.0 * (0.8 + prob_risk * 0.5)

            forecast_trajectory.append({
                "timestamp": t_forecast.strftime("%Y-%m-%dT%H:%M:%S"),
                "minute_offset": m,
                "projected_glucose": round(float(np.clip(projected_glucose, 45.0, 360.0)), 1),
                "ci_lower": round(float(np.clip(projected_glucose - ci_spread, 40.0, 360.0)), 1),
                "ci_upper": round(float(np.clip(projected_glucose + ci_spread, 45.0, 380.0)), 1),
                "threshold": 180.0
            })

        # Generate Groq Llama AI Prediction Insights
        ai_insights = self.groq_service.generate_prediction_insights(
            patient_meta={"id": patient_id},
            prob_risk=prob_risk,
            current_glucose=curr_g,
            rate_of_change=slope_15,
            feature_dict=feature_dict
        )

        result = {
            "patient_id": patient_id,
            "event": "glucose_above_180_mg_dl",
            "horizon_minutes": 120,
            "probability": round(prob_risk, 3),
            "prediction_status": "success",
            "as_of": as_of_dt.isoformat(),
            "model_version": version,
            "ai_engine": f"Groq Llama ({self.groq_service._working_model or 'llama-3.3-70b-versatile'})",
            "ai_prediction": ai_insights or {},
            "ai_prediction_narrative": (ai_insights.get("ai_prediction_narrative") if ai_insights else None) or (
                f"Glycemic trend indicates {prob_risk:.0%} excursion risk over 120 minutes with baseline velocity of {slope_15:+.2f} mg/dL/min."
            ),
            "forecast_trajectory": forecast_trajectory
        }

        if persist:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO predictions (
                    patient_id, prediction_timestamp, horizon_minutes, probability,
                    predicted_event, model_version, top_features_json, created_at
                )
                VALUES (?, ?, 120, ?, 'glucose_above_180_mg_dl', ?, ?, ?)
            """, (
                patient_id, as_of_dt.isoformat(), round(prob_risk, 3),
                version, "[]", datetime.now().isoformat()
            ))
            conn.commit()
            conn.close()

        return result

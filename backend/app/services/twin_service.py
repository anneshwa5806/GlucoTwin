import json
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from ..db.database import get_db_connection
from ..agents.digital_twin import DigitalTwinAgent
from ..agents.prediction import PredictionAgent

twin_agent = DigitalTwinAgent()
pred_agent = PredictionAgent()

def update_twin_state(patient_id: str, as_of_dt: datetime) -> Dict[str, Any]:
    """
    Synchronizes digital twin state, computes predictions, and verifies completed outcome windows.
    """
    # 1. Compute features and prediction
    feature_vec, feat_dict, quality = twin_agent.compute_features(patient_id, as_of_dt)
    risk_score = None
    if feature_vec is not None:
        pred = pred_agent.predict(patient_id, as_of_dt, feature_vec, feat_dict, persist=False)
        risk_score = pred.get("probability")

    # 2. Synchronize twin in database
    twin_state = twin_agent.synchronize_twin_state(patient_id, as_of_dt, risk_score)

    # 3. Check & record periodic prediction (every 15m)
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT prediction_timestamp FROM predictions
        WHERE patient_id = ?
        ORDER BY prediction_timestamp DESC LIMIT 1
    """, (patient_id,))
    last_pred = cursor.fetchone()

    should_log = True
    if last_pred:
        last_t = datetime.fromisoformat(last_pred["prediction_timestamp"])
        if (as_of_dt - last_t).total_seconds() < 900:
            should_log = False

    if should_log and risk_score is not None:
        cursor.execute("""
            INSERT INTO predictions (
                patient_id, prediction_timestamp, horizon_minutes, probability,
                predicted_event, model_version, top_features_json, created_at
            )
            VALUES (?, ?, 120, ?, 'glucose_above_180_mg_dl', 'v2.0.0-prod', '[]', ?)
        """, (patient_id, as_of_dt.isoformat(), risk_score, datetime.now().isoformat()))

    # 4. Outcome verification for past predictions whose 120-min window elapsed
    cursor.execute("""
        SELECT id, prediction_timestamp FROM predictions
        WHERE patient_id = ? AND outcome_verified = 0
    """, (patient_id,))
    unverified = cursor.fetchall()

    for u in unverified:
        p_time = datetime.fromisoformat(u["prediction_timestamp"])
        w_end = p_time + timedelta(minutes=120)
        if as_of_dt >= w_end:
            cursor.execute("""
                SELECT MAX(value) as peak_val FROM sensor_readings
                WHERE patient_id = ? AND signal_type = 'cgm'
                  AND timestamp > ? AND timestamp <= ?
            """, (patient_id, p_time.isoformat(), w_end.isoformat()))
            peak = cursor.fetchone()
            if peak and peak["peak_val"] is not None:
                peak_val = float(peak["peak_val"])
                actual = 1 if peak_val > 180.0 else 0
                cursor.execute("""
                    UPDATE predictions
                    SET actual_outcome = ?, outcome_verified = 1, peak_glucose_in_window = ?
                    WHERE id = ?
                """, (actual, peak_val, u["id"]))

    conn.commit()
    conn.close()
    return twin_state

def advance_replay(patient_id: str, minutes_to_advance: int = 15) -> Dict[str, Any]:
    """Advances simulated replay clock and syncs twin state."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM replay_sessions WHERE patient_id = ?", (patient_id,))
    sess = cursor.fetchone()
    if not sess:
        conn.close()
        raise ValueError(f"No replay session found for patient {patient_id}")

    curr_dt = datetime.fromisoformat(sess["current_time"])
    end_dt = datetime.fromisoformat(sess["end_time"])
    new_dt = min(end_dt, curr_dt + timedelta(minutes=minutes_to_advance))

    cursor.execute("""
        UPDATE replay_sessions
        SET current_time = ?, total_streamed = total_streamed + ?, is_active = 1
        WHERE patient_id = ?
    """, (new_dt.isoformat(), minutes_to_advance // 5, patient_id))
    conn.commit()
    conn.close()

    return update_twin_state(patient_id, new_dt)

def pause_replay(patient_id: str) -> None:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE replay_sessions SET is_active = 0 WHERE patient_id = ?", (patient_id,))
    conn.commit()
    conn.close()

def reset_replay(patient_id: str) -> Dict[str, Any]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT start_time FROM replay_sessions WHERE patient_id = ?", (patient_id,))
    sess = cursor.fetchone()
    reset_time = datetime.now()
    if sess:
        start_dt = datetime.fromisoformat(sess["start_time"])
        reset_time = start_dt + timedelta(hours=24, minutes=30)
        cursor.execute("""
            UPDATE replay_sessions
            SET current_time = ?, is_active = 0, total_streamed = 294
            WHERE patient_id = ?
        """, (reset_time.isoformat(), patient_id))

        cursor.execute("""
            UPDATE predictions
            SET outcome_verified = 0, actual_outcome = NULL, peak_glucose_in_window = NULL
            WHERE patient_id = ? AND prediction_timestamp > ?
        """, (patient_id, reset_time.isoformat()))
        conn.commit()
    conn.close()

    return update_twin_state(patient_id, reset_time)

def get_replay_status(patient_id: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM replay_sessions WHERE patient_id = ?", (patient_id,))
    sess = cursor.fetchone()
    conn.close()
    if not sess:
        return None

    start_dt = datetime.fromisoformat(sess["start_time"])
    curr_dt = datetime.fromisoformat(sess["current_time"])
    end_dt = datetime.fromisoformat(sess["end_time"])

    total = (end_dt - start_dt).total_seconds()
    elapsed = (curr_dt - start_dt).total_seconds()
    progress = round(min(100.0, max(0.0, (elapsed / total) * 100.0)), 1) if total > 0 else 0.0

    return {
        "patient_id": patient_id,
        "current_time": sess["current_time"],
        "start_time": sess["start_time"],
        "end_time": sess["end_time"],
        "is_active": bool(sess["is_active"]),
        "speed_multiplier": sess["speed_multiplier"],
        "total_streamed": sess["total_streamed"],
        "progress_percent": progress
    }

def simulate_scenario(patient_id: str, scenario_type: str, intensity: float = 1.0) -> Dict[str, Any]:
    """Hypothetical What-If scenario simulation."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT current_time FROM replay_sessions WHERE patient_id = ?", (patient_id,))
    sess = cursor.fetchone()
    conn.close()

    as_of_dt = datetime.fromisoformat(sess["current_time"]) if sess else datetime.now()
    feature_vec, feat_dict, _ = twin_agent.compute_features(patient_id, as_of_dt)

    if feature_vec is None:
        raise ValueError("Cannot simulate scenario: sensor features are missing.")

    pred = pred_agent.predict(patient_id, as_of_dt, feature_vec, feat_dict, persist=False)
    base_prob = pred.get("probability", 0.35) or 0.35
    base_trajectory = pred.get("forecast_trajectory", [])

    hypo_trajectory = []
    scenarios = {
        "carb_snack_30g": ("30g Carbohydrate Snack", +38.0 * intensity, 40.0, +0.28 * intensity),
        "carb_meal_60g": ("60g Mixed Meal", +68.0 * intensity, 65.0, +0.48 * intensity),
        "walk_30m": ("30-min Brisk Walk (Post-prandial)", -34.0 * intensity, 35.0, -0.32 * intensity),
        "missed_medication": ("Missed Scheduled Oral Agent", +42.0 * intensity, 80.0, +0.35 * intensity)
    }

    label, peak_effect, peak_min, risk_delta = scenarios.get(
        scenario_type, ("Custom Clinical Perturbation", 20.0 * intensity, 45.0, 0.15 * intensity)
    )

    hypo_prob = float(np.clip(base_prob + risk_delta, 0.02, 0.98))

    for pt in base_trajectory:
        m = pt["minute_offset"]
        t = pt["timestamp"]
        base_g = pt["projected_glucose"]

        # Pharmacodynamic curve
        effect = peak_effect * np.exp(-((m - peak_min) ** 2) / (2.0 * (28.0 ** 2))) if m > 0 else 0.0
        hypo_g = float(np.clip(base_g + effect, 45.0, 380.0))
        ci_spread = 6.0 + (m / 120.0) * 26.0 * (0.8 + hypo_prob * 0.5)

        hypo_trajectory.append({
            "timestamp": t,
            "minute_offset": m,
            "projected_glucose": round(hypo_g, 1),
            "ci_lower": round(float(np.clip(hypo_g - ci_spread, 40.0, 380.0)), 1),
            "ci_upper": round(float(np.clip(hypo_g + ci_spread, 45.0, 400.0)), 1),
            "threshold": 180.0
        })

    summary = (
        f"Simulating '{label}' at intensity {intensity:.1f}x alters the 120-minute excursion probability "
        f"from {base_prob:.1%} to {hypo_prob:.1%} (Δ {risk_delta:+.1%})."
    )

    return {
        "scenario_type": scenario_type,
        "scenario_label": label,
        "baseline_trajectory": base_trajectory,
        "hypothetical_trajectory": hypo_trajectory,
        "baseline_risk": round(base_prob, 3),
        "hypothetical_risk": round(hypo_prob, 3),
        "delta_risk": round(hypo_prob - base_prob, 3),
        "summary": summary,
        "disclaimer": "Digital twin simulation for research and clinical reasoning demonstration only. Not for treatment adjustments."
    }

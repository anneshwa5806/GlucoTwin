import json
from typing import List, Dict, Any, Optional
from ..db.database import get_db_connection

def get_predictions_history(patient_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    """Fetches prediction history and prospective verified outcomes."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, patient_id, prediction_timestamp, horizon_minutes, probability,
               predicted_event, model_version, top_features_json, actual_outcome,
               outcome_verified, peak_glucose_in_window, created_at
        FROM predictions
        WHERE patient_id = ?
        ORDER BY prediction_timestamp DESC
        LIMIT ?
    """, (patient_id, limit))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for r in rows:
        d = dict(r)
        d["top_features"] = json.loads(d["top_features_json"]) if d["top_features_json"] else []
        results.append(d)
    return results

def get_agent_audit_logs(patient_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    """Fetches AI agent execution trace logs."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, event_id, patient_id, timestamp, agent_name, action, status,
               input_summary, output_summary, details_json, latency_ms
        FROM agent_audit_logs
        WHERE patient_id = ?
        ORDER BY timestamp DESC
        LIMIT ?
    """, (patient_id, limit))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for r in rows:
        d = dict(r)
        d["details"] = json.loads(d["details_json"]) if d["details_json"] else {}
        results.append(d)
    return results

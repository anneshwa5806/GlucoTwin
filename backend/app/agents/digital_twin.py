import json
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Tuple
from ..db.database import get_db_connection
from ..ml.features import FEATURE_NAMES, extract_features_at_time
from ..ml.icmr_data import calculate_icmr_prior, get_asian_bmi_category
from ..schemas.agent import DataQualityResult

class DigitalTwinAgent:
    """
    Digital Twin Agent:
    Maintains the patient's continuous state representation, rolling features,
    sensor freshness, and synchronized chronological state in SQLite.
    Integrates ICMR-INDIAB baseline priors and user intake timeline.
    """
    NAME = "DigitalTwinAgent"

    def fetch_patient_meta(self, patient_id: str) -> Dict[str, Any]:
        """Loads static and longitudinal EHR context + ICMR demographic categories."""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, name, age, gender, cohort_type, state, setting, waist_circumference
            FROM patients WHERE id = ?
        """, (patient_id,))
        p = cursor.fetchone()
        if not p:
            conn.close()
            return {}

        cursor.execute("SELECT name, value FROM clinical_records WHERE patient_id = ?", (patient_id,))
        records = {r["name"]: r["value"] for r in cursor.fetchall()}
        conn.close()

        hba1c = 7.0
        if "Hemoglobin A1c" in records:
            try:
                hba1c = float(records["Hemoglobin A1c"])
            except ValueError:
                pass

        bmi = 28.0
        if "Baseline BMI" in records:
            try:
                bmi = float(str(records["Baseline BMI"]).split()[0])
            except ValueError:
                pass

        egfr = 80.0
        for k, v in records.items():
            if "eGFR" in k:
                try:
                    egfr = float(v)
                except ValueError:
                    pass

        has_htn = any("Hypertension" in k for k in records.keys())
        state = p["state"] if ("state" in p.keys() and p["state"]) else "Tamil Nadu"
        setting = p["setting"] if ("setting" in p.keys() and p["setting"]) else "Urban"
        gender = p["gender"] if ("gender" in p.keys() and p["gender"]) else "Female"
        waist_cm = float(p["waist_circumference"]) if ("waist_circumference" in p.keys() and p["waist_circumference"]) else 88.0

        icmr_prior_info = calculate_icmr_prior(
            state=state,
            setting=setting,
            gender=gender,
            age=float(p["age"]),
            bmi=bmi,
            waist_cm=waist_cm,
            has_hypertension=has_htn
        )

        return {
            "id": p["id"],
            "name": p["name"],
            "age": float(p["age"]),
            "gender": gender,
            "cohort_type": p["cohort_type"],
            "is_t2d": 1.0 if "Type 2" in p["cohort_type"] else 0.0,
            "hba1c": hba1c,
            "bmi": bmi,
            "egfr": egfr,
            "state": state,
            "setting": setting,
            "waist_circumference_cm": waist_cm,
            "has_hypertension": has_htn,
            "icmr_prior_probability": icmr_prior_info["icmr_prior_probability"],
            "asian_bmi_category": icmr_prior_info["asian_bmi_category"]
        }

    def fetch_historical_sensor_data(
        self,
        patient_id: str,
        as_of_dt: datetime,
        window_minutes: int = 120
    ) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Fetches telemetry strictly up to as_of_dt."""
        conn = get_db_connection()
        start_t = (as_of_dt - timedelta(minutes=window_minutes)).isoformat()
        end_t = as_of_dt.isoformat()

        df = pd.read_sql_query("""
            SELECT signal_type, timestamp, value 
            FROM sensor_readings
            WHERE patient_id = ? AND timestamp <= ? AND timestamp >= ?
            ORDER BY timestamp ASC
        """, conn, params=(patient_id, end_t, start_t))
        conn.close()

        df["timestamp"] = pd.to_datetime(df["timestamp"])
        cgm_df = df[df["signal_type"] == "cgm"].copy()
        hr_df = df[df["signal_type"] == "heart_rate"].copy()
        steps_df = df[df["signal_type"] == "steps"].copy()

        return cgm_df, hr_df, steps_df

    def record_patient_intake(
        self,
        patient_id: str,
        meal_desc: str,
        carbs_grams: float,
        minutes_ago: int,
        meal_type: str = "meal",
        activity_desc: Optional[str] = None,
        postprandial_flux: float = 0.0
    ):
        """Stores verified patient intake event in SQLite audit log."""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO patient_intakes (
                    patient_id, timestamp, meal_description, carbs_grams,
                    minutes_ago, meal_type, activity_description, postprandial_flux, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                patient_id, datetime.now().isoformat(), meal_desc, carbs_grams,
                minutes_ago, meal_type, activity_desc, postprandial_flux, datetime.now().isoformat()
            ))
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"Warning: Failed to record patient intake in database: {e}")

    def compute_features(
        self,
        patient_id: str,
        as_of_dt: datetime,
        patient_meta: Optional[Dict[str, Any]] = None,
        meal_event: Optional[Dict[str, Any]] = None
    ) -> Tuple[Optional[np.ndarray], Dict[str, float], Dict[str, Any]]:
        """Extracts engineered feature vector using features.py."""
        if patient_meta is None:
            patient_meta = self.fetch_patient_meta(patient_id)
        if not patient_meta:
            return None, {}, {"glucose_available": False, "wearable_available": False, "stale_inputs": ["patient_not_found"], "missing_features": []}

        cgm_df, hr_df, steps_df = self.fetch_historical_sensor_data(patient_id, as_of_dt, window_minutes=70)
        return extract_features_at_time(patient_id, as_of_dt, patient_meta, cgm_df, hr_df, steps_df, meal_event=meal_event)

    def synchronize_twin_state(
        self,
        patient_id: str,
        as_of_dt: datetime,
        risk_score: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Synchronizes the digital twin snapshot in SQLite and returns structured state.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        iso_t = as_of_dt.isoformat()

        cursor.execute("""
            SELECT signal_type, value, timestamp 
            FROM sensor_readings
            WHERE patient_id = ? AND timestamp <= ?
            ORDER BY timestamp DESC
            LIMIT 100
        """, (patient_id, iso_t))
        readings = cursor.fetchall()

        latest_cgm = None
        latest_cgm_time = None
        prev_cgm = None
        prev_cgm_time = None
        latest_hr = None
        latest_steps = 0.0

        for r in readings:
            st = r["signal_type"]
            val = float(r["value"])
            ts = datetime.fromisoformat(r["timestamp"])

            if st == "cgm":
                if latest_cgm is None:
                    latest_cgm = val
                    latest_cgm_time = ts
                elif prev_cgm is None and (latest_cgm_time - ts).total_seconds() >= 600:
                    prev_cgm = val
                    prev_cgm_time = ts
            elif st == "heart_rate" and latest_hr is None:
                latest_hr = val
            elif st == "steps" and (as_of_dt - ts).total_seconds() <= 3600:
                latest_steps += val

        rate_of_change = 0.0
        if latest_cgm is not None and prev_cgm is not None and prev_cgm_time is not None:
            delta_m = (latest_cgm_time - prev_cgm_time).total_seconds() / 60.0
            if delta_m > 0:
                rate_of_change = round((latest_cgm - prev_cgm) / (delta_m / 15.0), 2)

        freshness_minutes = int((as_of_dt - latest_cgm_time).total_seconds() / 60) if latest_cgm_time else 999
        twin_status = "synced" if freshness_minutes <= 15 else "stale"

        if risk_score is None:
            risk_category = "Unknown"
        elif risk_score >= 0.70:
            risk_category = "High"
        elif risk_score >= 0.40:
            risk_category = "Elevated"
        elif risk_score >= 0.20:
            risk_category = "Moderate"
        else:
            risk_category = "Low"

        sensor_status = {
            "cgm": "active" if freshness_minutes <= 15 else "stale",
            "heart_rate": "active" if latest_hr is not None else "missing",
            "steps": "active" if latest_steps > 0 else "idle",
            "hrv": "intermittent",
            "sleep": "monitoring"
        }

        cursor.execute("""
            INSERT INTO twin_states (
                patient_id, current_timestamp, latest_glucose, latest_hr, latest_steps,
                rate_of_change, risk_score, risk_category, twin_status,
                data_freshness_minutes, sensor_status_json, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(patient_id) DO UPDATE SET
                current_timestamp = excluded.current_timestamp,
                latest_glucose = excluded.latest_glucose,
                latest_hr = excluded.latest_hr,
                latest_steps = excluded.latest_steps,
                rate_of_change = excluded.rate_of_change,
                risk_score = excluded.risk_score,
                risk_category = excluded.risk_category,
                twin_status = excluded.twin_status,
                data_freshness_minutes = excluded.data_freshness_minutes,
                sensor_status_json = excluded.sensor_status_json,
                updated_at = excluded.updated_at
        """, (
            patient_id, iso_t, latest_cgm, latest_hr, latest_steps,
            rate_of_change, risk_score, risk_category, twin_status,
            freshness_minutes, json.dumps(sensor_status), datetime.now().isoformat()
        ))
        conn.commit()
        conn.close()

        return {
            "patient_id": patient_id,
            "current_timestamp": iso_t,
            "latest_glucose": latest_cgm,
            "latest_hr": latest_hr,
            "latest_steps": latest_steps,
            "rate_of_change": rate_of_change,
            "risk_score": risk_score,
            "risk_category": risk_category,
            "twin_status": twin_status,
            "data_freshness_minutes": freshness_minutes,
            "sensor_status": sensor_status,
            "updated_at": datetime.now().isoformat()
        }

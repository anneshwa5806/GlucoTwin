import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Tuple
from .icmr_data import calculate_icmr_prior, get_asian_bmi_category

FEATURE_NAMES = [
    # 1. Current Glucose & Freshness
    "glucose_current",
    "sensor_freshness_min",
    # 2. Glucose Trend
    "glucose_delta_15",
    "glucose_delta_30",
    "glucose_delta_60",
    "glucose_slope_15",  # mg/dL per min
    "glucose_slope_30",
    # 3. Variability (30m & 60m)
    "glucose_mean_30",
    "glucose_std_30",
    "glucose_mean_60",
    "glucose_std_60",
    "glucose_min_60",
    "glucose_max_60",
    "glucose_range_60",
    # 4. Recent Pattern
    "time_above_140_60m",  # minutes or fraction
    "time_above_180_60m",
    "glucose_recent_peak_60m",
    # 5. Wearables
    "hr_current",
    "hr_mean_60",
    "steps_sum_60",
    # 6. Clinical Context (EHR)
    "patient_age",
    "is_t2d",
    "baseline_hba1c",
    "baseline_bmi",
    "baseline_egfr",
    # 7. Data Quality & Missingness (explicit indicators)
    "cgm_reading_count_60m",
    "hr_is_missing",
    "steps_is_missing",
    "cgm_gap_detected",
    # 8. ICMR-INDIAB Epidemiological & Phenotypic Features
    "icmr_prior_prevalence",
    "is_urban",
    "asian_bmi_elevated",
    "has_hypertension",
    # 9. Recent Meal Intake Perturbation
    "last_meal_carbs",
    "time_since_last_meal_min",
    "postprandial_flux_estimate"
]

def extract_features_at_time(
    patient_id: str,
    as_of_dt: datetime,
    patient_meta: Dict[str, Any],
    cgm_df: pd.DataFrame,
    hr_df: pd.DataFrame,
    steps_df: pd.DataFrame,
    meal_event: Optional[Dict[str, Any]] = None
) -> Tuple[Optional[np.ndarray], Dict[str, float], Dict[str, Any]]:
    """
    Extracts engineered features for a single patient at timestamp as_of_dt.
    Enforces strict time causality (no lookahead leakage).
    Integrates ICMR-INDIAB population stratification and verified meal intake features.
    """
    window_start = as_of_dt - timedelta(minutes=65)
    
    # Filter historical windows
    p_cgm = cgm_df[(cgm_df["timestamp"] <= as_of_dt) & (cgm_df["timestamp"] >= window_start)].sort_values("timestamp")
    p_hr = hr_df[(hr_df["timestamp"] <= as_of_dt) & (hr_df["timestamp"] >= window_start)].sort_values("timestamp")
    p_steps = steps_df[(steps_df["timestamp"] <= as_of_dt) & (steps_df["timestamp"] >= window_start)].sort_values("timestamp")

    data_quality = {
        "glucose_available": len(p_cgm) > 0,
        "wearable_available": len(p_hr) > 0,
        "stale_inputs": [],
        "missing_features": []
    }

    if len(p_cgm) == 0:
        data_quality["missing_features"].append("cgm")
        data_quality["stale_inputs"].append("cgm_stream_empty")
        return None, {}, data_quality

    latest_cgm_time = p_cgm["timestamp"].iloc[-1]
    if isinstance(latest_cgm_time, str):
        latest_cgm_time = datetime.fromisoformat(latest_cgm_time)
        
    freshness_sec = (as_of_dt - latest_cgm_time).total_seconds()
    sensor_freshness_min = max(0.0, round(freshness_sec / 60.0, 1))

    if sensor_freshness_min > 30.0:
        data_quality["stale_inputs"].append(f"cgm_stale_{int(sensor_freshness_min)}m")

    # Current glucose
    cgm_vals = p_cgm["value"].values
    current_glucose = float(cgm_vals[-1])

    # Trend and deltas
    g_15_ago = current_glucose
    g_30_ago = current_glucose
    g_60_ago = current_glucose

    for _, row in p_cgm.iloc[::-1].iterrows():
        t = row["timestamp"]
        if isinstance(t, str):
            t = datetime.fromisoformat(t)
        diff_m = (as_of_dt - t).total_seconds() / 60.0
        if 10 <= diff_m <= 20 and g_15_ago == current_glucose:
            g_15_ago = float(row["value"])
        elif 25 <= diff_m <= 35 and g_30_ago == current_glucose:
            g_30_ago = float(row["value"])
        elif 50 <= diff_m <= 65 and g_60_ago == current_glucose:
            g_60_ago = float(row["value"])

    delta_15 = current_glucose - g_15_ago
    delta_30 = current_glucose - g_30_ago
    delta_60 = current_glucose - g_60_ago
    slope_15 = round(delta_15 / 15.0, 3)
    slope_30 = round(delta_30 / 30.0, 3)

    # Variability (30m vs 60m)
    p_cgm_30 = p_cgm[p_cgm["timestamp"] >= (as_of_dt - timedelta(minutes=32))]
    vals_30 = p_cgm_30["value"].values if len(p_cgm_30) > 0 else np.array([current_glucose])
    
    mean_30 = float(np.mean(vals_30))
    std_30 = float(np.std(vals_30)) if len(vals_30) > 1 else 0.0
    mean_60 = float(np.mean(cgm_vals))
    std_60 = float(np.std(cgm_vals)) if len(cgm_vals) > 1 else 0.0
    min_60 = float(np.min(cgm_vals))
    max_60 = float(np.max(cgm_vals))
    range_60 = max_60 - min_60

    # Recent patterns
    time_above_140 = float(np.mean(cgm_vals > 140.0))
    time_above_180 = float(np.mean(cgm_vals > 180.0))
    recent_peak_60 = max_60

    # Wearables
    hr_is_missing = 1.0 if len(p_hr) == 0 else 0.0
    if len(p_hr) > 0:
        hr_current = float(p_hr["value"].iloc[-1])
        hr_mean_60 = float(p_hr["value"].mean())
    else:
        hr_current = 72.0
        hr_mean_60 = 72.0
        data_quality["missing_features"].append("heart_rate")

    steps_is_missing = 1.0 if len(p_steps) == 0 else 0.0
    steps_sum_60 = float(p_steps["value"].sum()) if len(p_steps) > 0 else 0.0

    # Telemetry quality indicators
    cgm_count = len(cgm_vals)
    cgm_gap_detected = 1.0 if cgm_count < 6 else 0.0

    # Clinical Context (EHR)
    age = float(patient_meta.get("age", 55.0))
    is_t2d = float(patient_meta.get("is_t2d", 1.0))
    hba1c = float(patient_meta.get("hba1c", 7.2))
    bmi = float(patient_meta.get("bmi", 28.5))
    egfr = float(patient_meta.get("egfr", 80.0))

    # ICMR-INDIAB Features
    state = patient_meta.get("state", "Tamil Nadu")
    setting = patient_meta.get("setting", "Urban")
    gender = patient_meta.get("gender", "Female")
    is_urban = 1.0 if setting.lower() == "urban" else 0.0
    has_htn = bool(patient_meta.get("has_hypertension", True))

    icmr_profile = calculate_icmr_prior(
        state=state,
        setting=setting,
        gender=gender,
        age=age,
        bmi=bmi,
        waist_cm=patient_meta.get("waist_cm"),
        has_hypertension=has_htn
    )
    icmr_prior = float(icmr_profile["icmr_prior_probability"])
    asian_bmi_elev = 1.0 if icmr_profile["is_asian_bmi_elevated"] else 0.0
    htn_val = 1.0 if has_htn else 0.0

    # Meal Intake Features
    if meal_event:
        last_meal_carbs = float(meal_event.get("carbs_grams", 45.0))
        time_since_meal = float(meal_event.get("minutes_ago", 30))
    else:
        # Infer meal proximity from circadian hour
        hour = as_of_dt.hour + as_of_dt.minute / 60.0
        if 8.0 <= hour <= 10.5:
            time_since_meal = max(10.0, (hour - 8.5) * 60.0)
            last_meal_carbs = 45.0
        elif 12.5 <= hour <= 15.0:
            time_since_meal = max(10.0, (hour - 13.0) * 60.0)
            last_meal_carbs = 60.0
        elif 19.0 <= hour <= 21.5:
            time_since_meal = max(10.0, (hour - 19.5) * 60.0)
            last_meal_carbs = 65.0
        else:
            time_since_meal = 180.0
            last_meal_carbs = 0.0

    # Estimate active postprandial glucose flux
    flux_sigma = 35.0
    flux_peak_m = 45.0
    postprandial_flux = last_meal_carbs * np.exp(-((time_since_meal - flux_peak_m) ** 2) / (2.0 * (flux_sigma ** 2)))
    postprandial_flux = round(float(postprandial_flux), 2)

    feature_dict = {
        "glucose_current": current_glucose,
        "sensor_freshness_min": sensor_freshness_min,
        "glucose_delta_15": delta_15,
        "glucose_delta_30": delta_30,
        "glucose_delta_60": delta_60,
        "glucose_slope_15": slope_15,
        "glucose_slope_30": slope_30,
        "glucose_mean_30": mean_30,
        "glucose_std_30": std_30,
        "glucose_mean_60": mean_60,
        "glucose_std_60": std_60,
        "glucose_min_60": min_60,
        "glucose_max_60": max_60,
        "glucose_range_60": range_60,
        "time_above_140_60m": time_above_140,
        "time_above_180_60m": time_above_180,
        "glucose_recent_peak_60m": recent_peak_60,
        "hr_current": hr_current,
        "hr_mean_60": hr_mean_60,
        "steps_sum_60": steps_sum_60,
        "patient_age": age,
        "is_t2d": is_t2d,
        "baseline_hba1c": hba1c,
        "baseline_bmi": bmi,
        "baseline_egfr": egfr,
        "cgm_reading_count_60m": float(cgm_count),
        "hr_is_missing": hr_is_missing,
        "steps_is_missing": steps_is_missing,
        "cgm_gap_detected": cgm_gap_detected,
        # ICMR features
        "icmr_prior_prevalence": icmr_prior,
        "is_urban": is_urban,
        "asian_bmi_elevated": asian_bmi_elev,
        "has_hypertension": htn_val,
        # Meal features
        "last_meal_carbs": last_meal_carbs,
        "time_since_last_meal_min": time_since_meal,
        "postprandial_flux_estimate": postprandial_flux
    }

    feature_vector = np.array([[feature_dict[k] for k in FEATURE_NAMES]], dtype=np.float32)
    return feature_vector, feature_dict, data_quality

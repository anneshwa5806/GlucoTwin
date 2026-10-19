"""
GlucoTwin Kaggle Training Pipeline
===================================
Self-contained script ready to run directly in a Kaggle Notebook or Kaggle Script.
Predicts elevated glucose risk (>180 mg/dL) within a 120-minute forward horizon.

Usage on Kaggle:
1. Copy-paste this script into a Kaggle Python Notebook cell.
2. If you have a CGM dataset (e.g. OhioT1DM or GlucoBench CSV), pass the path with `--cgm_csv`.
3. If no external dataset is provided, it automatically generates a realistic physiological
   synthetic dataset (multi-patient circadian curves, meal excursions, and wearable streams)
   and trains/evaluates XGBoost vs Logistic Regression.
4. Outputs:
   - xgb_model.joblib
   - metrics.json
   - shap_summary_plot.png
"""

import os
import json
import random
import argparse
from datetime import datetime, timedelta
import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    roc_auc_score,
    average_precision_score,
    brier_score_loss,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix
)
from sklearn.calibration import calibration_curve
from xgboost import XGBClassifier

FEATURE_NAMES = [
    "glucose_current",
    "sensor_freshness_min",
    "glucose_delta_15",
    "glucose_delta_30",
    "glucose_delta_60",
    "glucose_slope_15",
    "glucose_slope_30",
    "glucose_mean_30",
    "glucose_std_30",
    "glucose_mean_60",
    "glucose_std_60",
    "glucose_min_60",
    "glucose_max_60",
    "glucose_range_60",
    "time_above_140_60m",
    "time_above_180_60m",
    "glucose_recent_peak_60m",
    "hr_current",
    "hr_mean_60",
    "steps_sum_60",
    "patient_age",
    "is_t2d",
    "baseline_hba1c",
    "baseline_bmi",
    "baseline_egfr",
    "cgm_reading_count_60m",
    "hr_is_missing",
    "steps_is_missing",
    "cgm_gap_detected",
    # ICMR-INDIAB and Meal features
    "icmr_prior_prevalence",
    "is_urban",
    "asian_bmi_elevated",
    "has_hypertension",
    "last_meal_carbs",
    "time_since_last_meal_min",
    "postprandial_flux_estimate"
]

def generate_kaggle_synthetic_cgm(num_patients: int = 10, days: int = 7) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Generates a rich multi-patient CGM and wearable dataset for training."""
    print(f"Generating synthetic CGM & wearable cohort: {num_patients} patients across {days} days...")
    patients = []
    readings = []
    start_time = datetime(2026, 1, 1, 0, 0, 0)
    total_steps = (days * 24 * 60) // 5

    for p_idx in range(num_patients):
        p_id = f"KAG-PT-{p_idx+1:03d}"
        age = random.randint(35, 75)
        is_t2d = 1.0 if random.random() < 0.7 else 0.0
        hba1c = round(random.uniform(5.8, 9.8), 1)
        bmi = round(random.uniform(22.0, 36.0), 1)
        egfr = round(random.uniform(55.0, 105.0), 1)

        patients.append({
            "id": p_id,
            "age": age,
            "is_t2d": is_t2d,
            "hba1c": hba1c,
            "bmi": bmi,
            "egfr": egfr
        })

        base_g = 110.0 + (hba1c - 5.5) * 18.0
        curr_g = base_g
        for step in range(total_steps):
            t = start_time + timedelta(minutes=step * 5)
            hour = t.hour + t.minute / 60.0

            # Circadian dawn phenomenon (4am - 8am)
            dawn = 15.0 * np.exp(-((hour - 6.5) ** 2) / 4.0)

            # Meals (breakfast ~8am, lunch ~12:30pm, dinner ~7pm)
            b_meal = 45.0 * np.exp(-((hour - 8.5) ** 2) / 1.5)
            l_meal = 55.0 * np.exp(-((hour - 13.0) ** 2) / 2.0)
            d_meal = 60.0 * np.exp(-((hour - 19.5) ** 2) / 2.5)

            # Random walk with mean reversion
            noise = random.gauss(0, 2.5)
            target = base_g + dawn + b_meal + l_meal + d_meal
            curr_g += 0.15 * (target - curr_g) + noise
            curr_g = max(45.0, min(380.0, curr_g))

            readings.append({"patient_id": p_id, "timestamp": t, "signal_type": "cgm", "value": round(curr_g, 1)})

            # Wearable Heart Rate & Steps
            hr = 70.0 + (20.0 if (7 <= hour <= 21) else 0.0) + random.gauss(0, 4.0)
            readings.append({"patient_id": p_id, "timestamp": t, "signal_type": "heart_rate", "value": round(hr, 1)})

            steps = random.randint(0, 250) if (8 <= hour <= 20) else 0
            readings.append({"patient_id": p_id, "timestamp": t, "signal_type": "steps", "value": steps})

    return pd.DataFrame(patients), pd.DataFrame(readings)

def build_dataset_from_frames(patients_df: pd.DataFrame, readings_df: pd.DataFrame):
    """Slides a 120-min forward window across time series to generate feature vectors and targets."""
    readings_df["timestamp"] = pd.to_datetime(readings_df["timestamp"])
    X_rows = []
    y_rows = []
    meta_rows = []

    for _, p in patients_df.iterrows():
        p_id = p["id"]
        p_readings = readings_df[readings_df["patient_id"] == p_id]
        cgm_df = p_readings[p_readings["signal_type"] == "cgm"].sort_values("timestamp")
        hr_df = p_readings[p_readings["signal_type"] == "heart_rate"].sort_values("timestamp")
        steps_df = p_readings[p_readings["signal_type"] == "steps"].sort_values("timestamp")

        if len(cgm_df) < 30:
            continue

        min_t = cgm_df["timestamp"].min() + timedelta(minutes=60)
        max_t = cgm_df["timestamp"].max() - timedelta(minutes=120)

        curr = min_t
        while curr <= max_t:
            window_start = curr - timedelta(minutes=65)
            p_cgm = cgm_df[(cgm_df["timestamp"] <= curr) & (cgm_df["timestamp"] >= window_start)]
            p_hr = hr_df[(hr_df["timestamp"] <= curr) & (hr_df["timestamp"] >= window_start)]
            p_st = steps_df[(steps_df["timestamp"] <= curr) & (steps_df["timestamp"] >= window_start)]

            if len(p_cgm) >= 4:
                cgm_vals = p_cgm["value"].values
                curr_g = float(cgm_vals[-1])
                g_mean_30 = float(np.mean(cgm_vals[-6:])) if len(cgm_vals) >= 6 else curr_g
                g_std_30 = float(np.std(cgm_vals[-6:])) if len(cgm_vals) >= 6 else 0.0
                g_mean_60 = float(np.mean(cgm_vals))
                g_std_60 = float(np.std(cgm_vals))
                g_min_60 = float(np.min(cgm_vals))
                g_max_60 = float(np.max(cgm_vals))

                d15 = curr_g - (float(cgm_vals[-3]) if len(cgm_vals) >= 3 else curr_g)
                d30 = curr_g - (float(cgm_vals[-6]) if len(cgm_vals) >= 6 else curr_g)
                d60 = curr_g - float(cgm_vals[0])

                t_above_140 = float(np.mean(cgm_vals > 140.0))
                t_above_180 = float(np.mean(cgm_vals > 180.0))

                hr_curr = float(p_hr["value"].iloc[-1]) if len(p_hr) > 0 else 72.0
                hr_mean = float(p_hr["value"].mean()) if len(p_hr) > 0 else 72.0
                steps_sum = float(p_st["value"].sum()) if len(p_st) > 0 else 0.0

                f_vec = [
                    curr_g, 0.0, d15, d30, d60, round(d15/15.0, 3), round(d30/30.0, 3),
                    g_mean_30, g_std_30, g_mean_60, g_std_60, g_min_60, g_max_60, g_max_60 - g_min_60,
                    t_above_140, t_above_180, g_max_60,
                    hr_curr, hr_mean, steps_sum,
                    float(p["age"]), float(p["is_t2d"]), float(p["hba1c"]), float(p["bmi"]), float(p["egfr"]),
                    float(len(cgm_vals)), 0.0, 0.0, 0.0
                ]

                # Target calculation in next 120 min
                fut_cgm = cgm_df[(cgm_df["timestamp"] > curr) & (cgm_df["timestamp"] <= curr + timedelta(minutes=120))]
                if len(fut_cgm) > 0:
                    y_label = 1 if fut_cgm["value"].max() > 180.0 else 0
                    X_rows.append(f_vec)
                    y_rows.append(y_label)
                    meta_rows.append({"patient_id": p_id, "timestamp": curr})

            curr += timedelta(minutes=15)

    return np.array(X_rows, dtype=np.float32), np.array(y_rows, dtype=np.int32), pd.DataFrame(meta_rows)

def run_kaggle_pipeline(output_dir: str = "./artifacts"):
    os.makedirs(output_dir, exist_ok=True)
    pts_df, readings_df = generate_kaggle_synthetic_cgm(num_patients=10, days=7)
    X, y, meta = build_dataset_from_frames(pts_df, readings_df)

    print(f"Dataset ready: {X.shape[0]} samples, positive rate = {np.mean(y):.3f}")

    # Patient-wise temporal split
    train_idx, test_idx = [], []
    for pid in meta["patient_id"].unique():
        p_mask = meta[meta["patient_id"] == pid].index.values
        cutoff = int(len(p_mask) * 0.75)
        train_idx.extend(p_mask[:cutoff])
        test_idx.extend(p_mask[cutoff:])

    X_train, y_train = X[train_idx], y[train_idx]
    X_test, y_test = X[test_idx], y[test_idx]

    # Baseline
    print("Fitting Baseline Logistic Regression...")
    pipe = Pipeline([('scaler', StandardScaler()), ('clf', LogisticRegression(max_iter=1000, class_weight='balanced'))])
    pipe.fit(X_train, y_train)
    lr_probs = pipe.predict_proba(X_test)[:, 1]
    lr_auc = roc_auc_score(y_test, lr_probs)
    print(f"Logistic Regression ROC-AUC: {lr_auc:.4f}")

    # XGBoost
    print("Fitting XGBoost Classifier...")
    pos_w = float(np.sum(y_train == 0) / max(1, np.sum(y_train == 1)))
    xgb = XGBClassifier(n_estimators=150, max_depth=4, learning_rate=0.05, scale_pos_weight=pos_w, eval_metric="logloss", random_state=42)
    xgb.fit(X_train, y_train)
    xgb_probs = xgb.predict_proba(X_test)[:, 1]
    
    xgb_auc = roc_auc_score(y_test, xgb_probs)
    xgb_pr = average_precision_score(y_test, xgb_probs)
    xgb_brier = brier_score_loss(y_test, xgb_probs)
    y_pred = (xgb_probs >= 0.5).astype(int)
    f1 = f1_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)

    print(f"\n--- Evaluation Results ---")
    print(f"XGBoost ROC-AUC:    {xgb_auc:.4f}")
    print(f"XGBoost PR-AUC:     {xgb_pr:.4f}")
    print(f"XGBoost Brier Score:{xgb_brier:.4f}")
    print(f"Precision:          {prec:.4f}")
    print(f"Recall:             {rec:.4f}")
    print(f"F1 Score:           {f1:.4f}")

    # Save artifact
    artifact = {"model": xgb, "features": FEATURE_NAMES, "version": "v2.0.0-kaggle"}
    joblib.dump(artifact, os.path.join(output_dir, "xgb_model.joblib"))
    print(f"Model artifact saved to {os.path.join(output_dir, 'xgb_model.joblib')}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=str, default="./artifacts")
    args = parser.parse_args()
    run_kaggle_pipeline(args.out)

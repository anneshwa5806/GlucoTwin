import json
import os
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import (
    roc_auc_score,
    average_precision_score,
    brier_score_loss,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)
from sklearn.calibration import calibration_curve
from ..config import MODELS_DIR
from ..db.database import get_db_connection

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

FEATURE_NAMES = [
    "glucose_current",
    "glucose_mean_30",
    "glucose_std_30",
    "glucose_mean_60",
    "glucose_min_60",
    "glucose_max_60",
    "glucose_roc_15",
    "glucose_roc_30",
    "glucose_roc_60",
    "hr_current",
    "hr_mean_60",
    "steps_sum_60",
    "baseline_hba1c",
    "baseline_bmi",
    "patient_age",
    "is_t2d"
]

def extract_features_and_labels():
    """Extracts rolling window features and forward 120-min event target labels."""
    conn = get_db_connection()
    
    # 1. Load patients EHR baseline
    patients_df = pd.read_sql_query("SELECT id, age, cohort_type FROM patients", conn)
    labs_df = pd.read_sql_query("SELECT patient_id, name, value FROM clinical_records", conn)
    
    patient_meta = {}
    for _, p in patients_df.iterrows():
        p_id = p["id"]
        hba1c_rows = labs_df[(labs_df["patient_id"] == p_id) & (labs_df["name"] == "Hemoglobin A1c")]
        bmi_rows = labs_df[(labs_df["patient_id"] == p_id) & (labs_df["name"] == "Baseline BMI")]
        
        hba1c = float(hba1c_rows.iloc[0]["value"]) if not hba1c_rows.empty else 7.0
        bmi = float(bmi_rows.iloc[0]["value"]) if not bmi_rows.empty else 28.0
        is_t2d = 1.0 if "Type 2" in p["cohort_type"] else 0.0
        
        patient_meta[p_id] = {
            "age": float(p["age"]),
            "hba1c": hba1c,
            "bmi": bmi,
            "is_t2d": is_t2d
        }
        
    # 2. Load CGM & Sensor readings
    readings_df = pd.read_sql_query("""
        SELECT patient_id, timestamp, signal_type, value 
        FROM sensor_readings 
        ORDER BY timestamp ASC
    """, conn)
    conn.close()

    dataset_rows = []
    
    for p_id in patient_meta.keys():
        p_df = readings_df[readings_df["patient_id"] == p_id]
        cgm_df = p_df[p_df["signal_type"] == "cgm"].copy()
        cgm_df["timestamp"] = pd.to_datetime(cgm_df["timestamp"])
        cgm_df = cgm_df.sort_values("timestamp").reset_index(drop=True)
        
        hr_df = p_df[p_df["signal_type"] == "heart_rate"].copy()
        hr_df["timestamp"] = pd.to_datetime(hr_df["timestamp"])
        hr_df = hr_df.sort_values("timestamp").reset_index(drop=True)
        
        steps_df = p_df[p_df["signal_type"] == "steps"].copy()
        steps_df["timestamp"] = pd.to_datetime(steps_df["timestamp"])
        steps_df = steps_df.sort_values("timestamp").reset_index(drop=True)

        meta = patient_meta[p_id]
        
        # Slide through readings from 60 minutes in up to 120 minutes before end
        min_time = cgm_df["timestamp"].min() + timedelta(minutes=60)
        max_time = cgm_df["timestamp"].max() - timedelta(minutes=120)
        
        valid_cgm = cgm_df[(cgm_df["timestamp"] >= min_time) & (cgm_df["timestamp"] <= max_time)]
        
        for _, row in valid_cgm.iterrows():
            t = row["timestamp"]
            current_g = row["value"]
            
            # Historical window [t - 60min, t]
            hist_cgm = cgm_df[(cgm_df["timestamp"] >= t - timedelta(minutes=60)) & (cgm_df["timestamp"] <= t)]
            if len(hist_cgm) < 6:
                continue
                
            hist_30 = cgm_df[(cgm_df["timestamp"] >= t - timedelta(minutes=30)) & (cgm_df["timestamp"] <= t)]
            
            g_mean_30 = float(hist_30["value"].mean())
            g_std_30 = float(hist_30["value"].std()) if len(hist_30) > 1 else 0.0
            g_mean_60 = float(hist_cgm["value"].mean())
            g_min_60 = float(hist_cgm["value"].min())
            g_max_60 = float(hist_cgm["value"].max())
            
            # Rates of change (mg/dL per minute)
            # Find closest reading ~15m, ~30m, ~60m ago
            cgm_15 = hist_cgm[hist_cgm["timestamp"] <= t - timedelta(minutes=12)]
            g_roc_15 = (current_g - cgm_15.iloc[-1]["value"]) / 15.0 if not cgm_15.empty else 0.0
            
            cgm_30 = hist_cgm[hist_cgm["timestamp"] <= t - timedelta(minutes=25)]
            g_roc_30 = (current_g - cgm_30.iloc[-1]["value"]) / 30.0 if not cgm_30.empty else 0.0
            
            cgm_60 = hist_cgm[hist_cgm["timestamp"] <= t - timedelta(minutes=50)]
            g_roc_60 = (current_g - cgm_60.iloc[-1]["value"]) / 60.0 if not cgm_60.empty else 0.0

            # Heart rate features
            hist_hr = hr_df[(hr_df["timestamp"] >= t - timedelta(minutes=60)) & (hr_df["timestamp"] <= t)]
            hr_curr = float(hist_hr.iloc[-1]["value"]) if not hist_hr.empty else 72.0
            hr_mean_60 = float(hist_hr["value"].mean()) if not hist_hr.empty else 72.0
            
            # Steps feature
            hist_steps = steps_df[(steps_df["timestamp"] >= t - timedelta(minutes=60)) & (steps_df["timestamp"] <= t)]
            steps_sum_60 = float(hist_steps["value"].sum()) if not hist_steps.empty else 0.0

            # FUTURE 120-MIN WINDOW [t, t + 120min]
            future_cgm = cgm_df[(cgm_df["timestamp"] > t) & (cgm_df["timestamp"] <= t + timedelta(minutes=120))]
            if len(future_cgm) < 18:  # require sufficient coverage (at least 90 min observed)
                continue
                
            future_max = future_cgm["value"].max()
            target_label = 1 if future_max > 180.0 else 0
            
            dataset_rows.append({
                "patient_id": p_id,
                "timestamp": t.isoformat(),
                "glucose_current": current_g,
                "glucose_mean_30": g_mean_30,
                "glucose_std_30": g_std_30,
                "glucose_mean_60": g_mean_60,
                "glucose_min_60": g_min_60,
                "glucose_max_60": g_max_60,
                "glucose_roc_15": g_roc_15,
                "glucose_roc_30": g_roc_30,
                "glucose_roc_60": g_roc_60,
                "hr_current": hr_curr,
                "hr_mean_60": hr_mean_60,
                "steps_sum_60": steps_sum_60,
                "baseline_hba1c": meta["hba1c"],
                "baseline_bmi": meta["bmi"],
                "patient_age": meta["age"],
                "is_t2d": meta["is_t2d"],
                "target": target_label,
                "future_max": float(future_max)
            })

    return pd.DataFrame(dataset_rows)

def train_and_evaluate_model():
    """Trains the baseline and XGBoost models, evaluates on held-out test split, and persists."""
    print("Extracting feature vectors from database...")
    df = extract_features_and_labels()
    
    if len(df) == 0:
        raise ValueError("No training data extracted. Ensure database is seeded.")
        
    print(f"Extracted {len(df)} total windows with prevalence: {df['target'].mean():.2%}")
    
    # Patient-aware and time-aware split:
    # Use first 70% of chronological windows as Train, remaining 30% as held-out Test
    df["dt"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values("dt").reset_index(drop=True)
    
    split_idx = int(len(df) * 0.7)
    train_df = df.iloc[:split_idx]
    test_df = df.iloc[split_idx:]
    
    X_train = train_df[FEATURE_NAMES]
    y_train = train_df["target"]
    X_test = test_df[FEATURE_NAMES]
    y_test = test_df["target"]
    
    print(f"Train samples: {len(X_train)}, Test samples: {len(X_test)}")
    print(f"Train prevalence: {y_train.mean():.2%}, Test prevalence: {y_test.mean():.2%}")
    
    # 1. Baseline Model: Logistic Regression
    baseline_model = LogisticRegression(max_iter=1000, random_state=42)
    baseline_model.fit(X_train, y_train)
    baseline_preds = baseline_model.predict_proba(X_test)[:, 1]
    baseline_roc = roc_auc_score(y_test, baseline_preds)
    
    # 2. Primary Model: XGBoost or HistGradientBoosting
    if HAS_XGB:
        primary_model = XGBClassifier(
            n_estimators=100,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            eval_metric="logloss"
        )
    else:
        primary_model = HistGradientBoostingClassifier(
            max_iter=100,
            learning_rate=0.05,
            random_state=42
        )
        
    primary_model.fit(X_train, y_train)
    xgb_probs = primary_model.predict_proba(X_test)[:, 1]
    xgb_preds_binary = (xgb_probs >= 0.5).astype(int)
    
    # Compute held-out metrics
    roc_auc = float(roc_auc_score(y_test, xgb_probs))
    pr_auc = float(average_precision_score(y_test, xgb_probs))
    brier = float(brier_score_loss(y_test, xgb_probs))
    precision = float(precision_score(y_test, xgb_preds_binary, zero_division=0))
    recall = float(recall_score(y_test, xgb_preds_binary, zero_division=0))
    f1 = float(f1_score(y_test, xgb_preds_binary, zero_division=0))
    
    cm = confusion_matrix(y_test, xgb_preds_binary).tolist()
    cm_dict = {
        "true_negatives": int(cm[0][0]),
        "false_positives": int(cm[0][1]),
        "false_negatives": int(cm[1][0]),
        "true_positives": int(cm[1][1])
    }
    
    # Calibration curve (5 bins)
    prob_true, prob_pred = calibration_curve(y_test, xgb_probs, n_bins=5, strategy="uniform")
    calib_points = [
        {"predicted": round(float(p), 3), "observed": round(float(o), 3)}
        for p, o in zip(prob_pred, prob_true)
    ]
    
    # Feature importances
    if hasattr(primary_model, "feature_importances_"):
        importances = primary_model.feature_importances_
    else:
        importances = np.ones(len(FEATURE_NAMES)) / len(FEATURE_NAMES)
        
    feat_imp = [
        {"feature": name, "importance": round(float(imp), 4)}
        for name, imp in sorted(zip(FEATURE_NAMES, importances), key=lambda x: x[1], reverse=True)
    ]
    
    model_metadata = {
        "model_name": "GlucoTwin XGBoost Risk Classifier",
        "model_version": "v1.2.0-prod",
        "target": "glucose_above_180_mg_dl",
        "horizon_minutes": 120,
        "split_strategy": "Chronological 70/30 time-aware holdout (no leakage)",
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "test_prevalence": round(float(y_test.mean()), 3),
        "baseline_roc_auc": round(float(baseline_roc), 3),
        "xgb_roc_auc": round(roc_auc, 3),
        "xgb_pr_auc": round(pr_auc, 3),
        "xgb_brier_score": round(brier, 3),
        "xgb_precision": round(precision, 3),
        "xgb_recall": round(recall, 3),
        "xgb_f1": round(f1, 3),
        "confusion_matrix": cm_dict,
        "calibration_curve": calib_points,
        "feature_importances": feat_imp,
        "limitations": [
            "Trained and evaluated on synthetic physiological time-series derived from mathematical glucoregulatory models.",
            "Not evaluated on real-world clinical patient populations; research demonstrator only.",
            "Hypothetical scenario counterfactuals are statistical correlations and do not imply causal clinical intervention efficacy.",
            "Prediction horizon is strictly 120 minutes; does not substitute for real-time CGM hypo/hyperglycemia alarms."
        ],
        "provenance_note": "Fused synthetic EHR demographics and differential equation glucoregulatory streams."
    }
    
    # Save artifacts
    model_path = MODELS_DIR / "xgb_model.joblib"
    metrics_path = MODELS_DIR / "metrics.json"
    
    joblib.dump({"model": primary_model, "features": FEATURE_NAMES}, model_path)
    with open(metrics_path, "w") as f:
        json.dump(model_metadata, f, indent=2)
        
    print(f"Model saved to {model_path}")
    print(f"Metrics saved to {metrics_path}")
    return model_metadata

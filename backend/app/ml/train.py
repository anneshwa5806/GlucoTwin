import json
import os
import argparse
from pathlib import Path
from datetime import datetime, timedelta
import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from xgboost import XGBClassifier

from .features import FEATURE_NAMES, extract_features_at_time
from .evaluate import evaluate_predictions
from ..config import ARTIFACTS_DIR, MODELS_DIR
from ..db.database import get_db_connection

def build_training_dataset():
    """
    Extracts rolling window features and forward 120-min event target labels
    from the patient database with zero future leakage.
    Target: y = 1 if max(glucose in next 120m) > 180 mg/dL, else 0.
    """
    conn = get_db_connection()
    patients_df = pd.read_sql_query("SELECT id, age, gender, cohort_type, state, setting, waist_circumference FROM patients", conn)
    labs_df = pd.read_sql_query("SELECT patient_id, name, value FROM clinical_records", conn)
    readings_df = pd.read_sql_query("SELECT patient_id, timestamp, signal_type, value FROM sensor_readings ORDER BY timestamp ASC", conn)
    conn.close()

    patient_meta = {}
    for _, p in patients_df.iterrows():
        p_id = p["id"]
        hba1c_rows = labs_df[(labs_df["patient_id"] == p_id) & (labs_df["name"] == "Hemoglobin A1c")]
        bmi_rows = labs_df[(labs_df["patient_id"] == p_id) & (labs_df["name"] == "Baseline BMI")]
        egfr_rows = labs_df[(labs_df["patient_id"] == p_id) & (labs_df["name"].str.contains("eGFR"))]
        htn_rows = labs_df[(labs_df["patient_id"] == p_id) & (labs_df["name"].str.contains("Hypertension"))]

        hba1c = float(hba1c_rows.iloc[0]["value"]) if not hba1c_rows.empty else 7.0
        bmi_val = 28.0
        if not bmi_rows.empty:
            try:
                bmi_val = float(str(bmi_rows.iloc[0]["value"]).split()[0])
            except ValueError:
                pass

        egfr_val = float(egfr_rows.iloc[0]["value"]) if not egfr_rows.empty else 80.0
        is_t2d = 1.0 if "Type 2" in p["cohort_type"] else 0.0

        patient_meta[p_id] = {
            "age": float(p["age"]),
            "gender": p.get("gender") or "Female",
            "state": p.get("state") or "Tamil Nadu",
            "setting": p.get("setting") or "Urban",
            "waist_cm": float(p.get("waist_circumference") or 88.0),
            "has_hypertension": not htn_rows.empty,
            "hba1c": hba1c,
            "bmi": bmi_val,
            "egfr": egfr_val,
            "is_t2d": is_t2d
        }

    readings_df["timestamp"] = pd.to_datetime(readings_df["timestamp"])
    
    X_rows = []
    y_rows = []
    patient_ids = []
    timestamps = []

    for p_id, meta in patient_meta.items():
        p_readings = readings_df[readings_df["patient_id"] == p_id]
        cgm_df = p_readings[p_readings["signal_type"] == "cgm"].sort_values("timestamp")
        hr_df = p_readings[p_readings["signal_type"] == "heart_rate"].sort_values("timestamp")
        steps_df = p_readings[p_readings["signal_type"] == "steps"].sort_values("timestamp")

        if len(cgm_df) < 20:
            continue

        min_time = cgm_df["timestamp"].min() + timedelta(minutes=60)
        max_time = cgm_df["timestamp"].max() - timedelta(minutes=120)

        # Step every 15 minutes through the time series
        curr = min_time
        while curr <= max_time:
            # Feature vector strictly using data <= curr
            vec, feat_dict, quality = extract_features_at_time(p_id, curr, meta, cgm_df, hr_df, steps_df)
            
            if vec is not None:
                # Target: any glucose reading in [curr, curr + 120min] > 180 mg/dL
                window_end = curr + timedelta(minutes=120)
                future_cgm = cgm_df[(cgm_df["timestamp"] > curr) & (cgm_df["timestamp"] <= window_end)]
                
                if len(future_cgm) > 0:
                    max_future_g = future_cgm["value"].max()
                    label = 1 if max_future_g > 180.0 else 0
                    
                    X_rows.append(vec[0])
                    y_rows.append(label)
                    patient_ids.append(p_id)
                    timestamps.append(curr)

            curr += timedelta(minutes=15)

    X = np.array(X_rows, dtype=np.float32)
    y = np.array(y_rows, dtype=np.int32)
    df_meta = pd.DataFrame({"patient_id": patient_ids, "timestamp": timestamps})
    return X, y, df_meta

def train_and_evaluate(output_dir: Path = None):
    """
    Trains both Logistic Regression baseline and XGBoost binary classifier,
    evaluates using time-aware patient-split validation, and saves artifacts.
    """
    if output_dir is None:
        output_dir = ARTIFACTS_DIR
    output_dir.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    print("Extracting features and target labels from database...")
    X, y, meta_df = build_training_dataset()
    print(f"Dataset generated: {X.shape[0]} samples with {X.shape[1]} features.")
    print(f"Overall positive class prevalence: {np.mean(y):.3f}")

    # Patient-wise and time-aware split:
    # We hold out the last 25% of time for each patient as the rigorous prospective test set
    train_indices = []
    test_indices = []
    
    for p_id in meta_df["patient_id"].unique():
        p_idx = meta_df[meta_df["patient_id"] == p_id].index.values
        split_point = int(len(p_idx) * 0.75)
        train_indices.extend(p_idx[:split_point])
        test_indices.extend(p_idx[split_point:])

    X_train, y_train = X[train_indices], y[train_indices]
    X_test, y_test = X[test_indices], y[test_indices]

    print(f"Train samples: {len(X_train)} (prevalence: {np.mean(y_train):.3f})")
    print(f"Test samples:  {len(X_test)} (prevalence: {np.mean(y_test):.3f})")

    # 1. Baseline Model: Logistic Regression with StandardScaler
    print("\nTraining Baseline Model: Logistic Regression...")
    lr_pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', LogisticRegression(max_iter=1000, class_weight='balanced', random_state=42))
    ])
    lr_pipeline.fit(X_train, y_train)
    lr_probs = lr_pipeline.predict_proba(X_test)[:, 1]
    lr_metrics = evaluate_predictions(y_test, lr_probs)
    print(f"Baseline Logistic Regression ROC-AUC: {lr_metrics['roc_auc']}, PR-AUC: {lr_metrics['pr_auc']}, Brier: {lr_metrics['brier_score']}")

    # 2. Primary Model: XGBoost Binary Classifier
    print("\nTraining Primary Model: XGBoost Classifier...")
    # Calculate scale_pos_weight
    neg_count = np.sum(y_train == 0)
    pos_count = np.sum(y_train == 1)
    scale_weight = float(neg_count / max(1, pos_count))

    xgb_model = XGBClassifier(
        n_estimators=120,
        max_depth=4,
        learning_rate=0.06,
        subsample=0.85,
        colsample_bytree=0.85,
        scale_pos_weight=scale_weight,
        random_state=42,
        eval_metric="logloss"
    )
    xgb_model.fit(X_train, y_train)
    xgb_probs = xgb_model.predict_proba(X_test)[:, 1]
    xgb_metrics = evaluate_predictions(y_test, xgb_probs)
    print(f"Primary XGBoost ROC-AUC: {xgb_metrics['roc_auc']}, PR-AUC: {xgb_metrics['pr_auc']}, Brier: {xgb_metrics['brier_score']}")
    print(f"Precision: {xgb_metrics['precision']}, Recall: {xgb_metrics['recall']}, F1: {xgb_metrics['f1']}")

    # Feature Importances
    importances = xgb_model.feature_importances_
    sorted_feat_idx = np.argsort(importances)[::-1]
    feature_importances_list = [
        {"feature": FEATURE_NAMES[i], "importance": round(float(importances[i]), 4)}
        for i in sorted_feat_idx
    ]

    # Model Card / Metrics payload
    metrics_summary = {
        "model_name": "XGBoost Elevated Glucose Risk Classifier",
        "model_version": "v2.0.0-prod",
        "target": "Future glucose > 180 mg/dL within 120 minutes (binary yt = 1)",
        "horizon_minutes": 120,
        "split_strategy": "Patient-wise chronological holdout (prospective temporal test split 75/25)",
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "test_prevalence": xgb_metrics["test_prevalence"],
        "baseline_roc_auc": lr_metrics["roc_auc"],
        "baseline_pr_auc": lr_metrics["pr_auc"],
        "baseline_brier_score": lr_metrics["brier_score"],
        "xgb_roc_auc": xgb_metrics["roc_auc"],
        "xgb_pr_auc": xgb_metrics["pr_auc"],
        "xgb_brier_score": xgb_metrics["brier_score"],
        "xgb_precision": xgb_metrics["precision"],
        "xgb_recall": xgb_metrics["recall"],
        "xgb_f1": xgb_metrics["f1"],
        "false_alert_rate": xgb_metrics["false_alert_rate"],
        "confusion_matrix": xgb_metrics["confusion_matrix"],
        "calibration_curve": xgb_metrics["calibration_curve"],
        "feature_importances": feature_importances_list,
        "limitations": [
            "Trained on synthetic physiological streams reflecting OhioT1DM / UVA-Padova circadian dynamics.",
            "Missing wearable or sensor data triggers explicit missingness flags and requires clinical verification.",
            "Predictions are statistical risk probabilities over a 120-minute window; not autonomous insulin dosing instructions."
        ],
        "provenance_note": "Evaluated on temporal test split with strict time-ordered causality and zero lookahead leakage."
    }

    # Save artifacts into ARTIFACTS_DIR
    model_artifact = {
        "model": xgb_model,
        "features": FEATURE_NAMES,
        "model_version": "v2.0.0-prod",
        "trained_at": datetime.now().isoformat(),
        "baseline_model": lr_pipeline
    }
    
    joblib.dump(model_artifact, output_dir / "xgb_model.joblib")
    with open(output_dir / "metrics.json", "w") as f:
        json.dump(metrics_summary, f, indent=2)
    with open(output_dir / "features.json", "w") as f:
        json.dump(FEATURE_NAMES, f, indent=2)

    # Mirror to MODELS_DIR for full backward compatibility
    joblib.dump(model_artifact, MODELS_DIR / "xgb_model.joblib")
    with open(MODELS_DIR / "metrics.json", "w") as f:
        json.dump(metrics_summary, f, indent=2)

    print(f"\nModel artifacts successfully saved to {output_dir} and mirrored to {MODELS_DIR}.")
    return metrics_summary

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="GlucoTwin ML Model Training Pipeline")
    parser.add_argument("--out", type=str, default=str(ARTIFACTS_DIR), help="Output directory for model artifacts")
    args = parser.parse_args()
    train_and_evaluate(Path(args.out))

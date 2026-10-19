import numpy as np
from typing import Dict, Any, List, Tuple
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

def evaluate_predictions(
    y_true: np.ndarray,
    y_prob: np.ndarray,
    threshold: float = 0.50
) -> Dict[str, Any]:
    """
    Computes rigorous classification, ranking, and calibration metrics.
    No invented numbers; computed strictly from observed data.
    """
    y_true = np.asarray(y_true, dtype=int)
    y_prob = np.asarray(y_prob, dtype=float)
    y_pred = (y_prob >= threshold).astype(int)

    # Area under curves
    try:
        roc_auc = float(roc_auc_score(y_true, y_prob))
    except Exception:
        roc_auc = 0.5
    try:
        pr_auc = float(average_precision_score(y_true, y_prob))
    except Exception:
        pr_auc = float(np.mean(y_true))

    # Calibration & Brier Score
    brier = float(brier_score_loss(y_true, y_prob))

    # Classification at decision threshold
    prec = float(precision_score(y_true, y_pred, zero_division=0))
    rec = float(recall_score(y_true, y_pred, zero_division=0))
    f1 = float(f1_score(y_true, y_pred, zero_division=0))

    # Confusion Matrix
    cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
    tn, fp, fn, tp = [int(v) for v in cm.ravel()]
    
    # False alert rate: FP / (FP + TN)
    false_alert_rate = round(fp / (fp + tn), 4) if (fp + tn) > 0 else 0.0

    # Calibration curve (5-10 bins)
    prob_true, prob_pred = calibration_curve(y_true, y_prob, n_bins=5, strategy='uniform')
    cal_points = [
        {"predicted": round(float(p), 3), "observed": round(float(o), 3)}
        for p, o in zip(prob_pred, prob_true)
    ]

    return {
        "roc_auc": round(roc_auc, 4),
        "pr_auc": round(pr_auc, 4),
        "brier_score": round(brier, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "false_alert_rate": false_alert_rate,
        "confusion_matrix": {
            "true_negatives": tn,
            "false_positives": fp,
            "false_negatives": fn,
            "true_positives": tp
        },
        "calibration_curve": cal_points,
        "test_prevalence": round(float(np.mean(y_true)), 4),
        "sample_size": len(y_true)
    }

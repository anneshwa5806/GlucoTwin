import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    resp = client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert "GlucoTwin" in data["service"]

def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "healthy"

def test_get_patients():
    resp = client.get("/api/patients")
    assert resp.status_code == 200
    patients = resp.json()
    assert len(patients) >= 3
    assert any(p["id"] == "GT-0001" for p in patients)
    assert any(p.get("state") == "Tamil Nadu" for p in patients)
    assert any("icmr_prior" in p for p in patients)

def test_get_patient_detail():
    resp = client.get("/api/patients/GT-0001")
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "Elena Rostova"
    assert "clinical_records" in data
    assert data["baseline_hba1c"] is not None
    assert data["state"] == "Tamil Nadu"
    assert data["setting"] == "Urban"

def test_get_patient_twin():
    resp = client.get("/api/patients/GT-0001/twin")
    assert resp.status_code == 200
    data = resp.json()
    assert "latest_glucose" in data
    assert "risk_category" in data

def test_predict_endpoint_empty_body():
    resp = client.post("/api/patients/GT-0001/predict")
    assert resp.status_code == 200
    data = resp.json()
    assert data["patient_id"] == "GT-0001"
    assert "probability" in data
    assert "top_features" in data
    assert "data_quality" in data

def test_predict_with_meal_payload():
    payload = {
        "meal_description": "2 Rotis + Dal + Green Sabzi",
        "carbs_grams": 45.0,
        "minutes_ago": 30,
        "meal_type": "lunch"
    }
    resp = client.post("/api/patients/GT-0001/predict", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["patient_id"] == "GT-0001"
    assert "probability" in data
    assert len(data["top_features"]) > 0

def test_patient_intake_endpoint():
    payload = {
        "meal_event": {
            "meal_description": "White Rice + Sambar + Curd",
            "carbs_grams": 70.0,
            "minutes_ago": 40,
            "meal_type": "lunch"
        },
        "activity_description": "Sitting at office desk"
    }
    resp = client.post("/api/patients/GT-0001/intake", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["patient_id"] == "GT-0001"
    assert data["intake_verification"]["meal_verified"] is True
    assert data["intake_verification"]["estimated_carbs"] == 70.0
    assert data["icmr_profile"]["state"] == "Tamil Nadu"
    assert data["icmr_profile"]["setting"] == "Urban"
    assert data["prediction"]["probability"] is not None

def test_icmr_benchmarks_endpoint():
    resp = client.get("/api/icmr/benchmarks")
    assert resp.status_code == 200
    data = resp.json()
    assert "ICMR-INDIAB" in data["study"]
    assert "state_prevalences" in data
    assert "Tamil Nadu" in data["state_prevalences"]
    assert "asian_indian_bmi_guidelines" in data

def test_agent_run_endpoint():
    resp = client.post("/api/patients/GT-0001/agents/run")
    assert resp.status_code == 200
    data = resp.json()
    assert data["patient_id"] == "GT-0001"
    assert "data_quality" in data
    assert "explanation" in data
    assert "clinical_summary" in data
    assert "audit_trail" in data

def test_model_metrics():
    resp = client.get("/api/model/metrics")
    assert resp.status_code == 200
    data = resp.json()
    assert "xgb_roc_auc" in data
    assert "confusion_matrix" in data

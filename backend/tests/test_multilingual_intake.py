import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.agents.multilingual_intake import MultilingualClinicalIntakeAgent
from app.services.multilingual_service import MultilingualService
from app.schemas.agent import MultilingualIntakePayload, IntakeConfirmationRequest

client = TestClient(app)

def test_language_detection():
    service = MultilingualService()
    
    # 1. Bengali
    bn_res = service.detect_language("আমি একটু আগে ভাত আর ডাল খেয়েছি। প্রায় আধ ঘণ্টা হয়েছে।")
    assert bn_res.detected_language == "bn"
    assert bn_res.script == "Bengali"
    assert bn_res.confidence > 0.8

    # 2. Hindi
    hi_res = service.detect_language("मैंने आधे घंटे पहले दो रोटी और दाल खाई।")
    assert hi_res.detected_language == "hi"
    assert hi_res.script == "Devanagari"

    # 3. Tamil
    ta_res = service.detect_language("அரை மணி நேரத்திற்கு முன்பு சாதமும் சாம்பாரும் சாப்பிட்டேன்.")
    assert ta_res.detected_language == "ta"
    assert ta_res.script == "Tamil"

    # 4. Telugu
    te_res = service.detect_language("అరగంట క్రితం అన్నం, పప్పు తిన్నాను.")
    assert te_res.detected_language == "te"
    assert te_res.script == "Telugu"

    # 5. Marathi
    mr_res = service.detect_language("मी अर्ध्या तासापूर्वी भात आणि डाळ खाल्ली.")
    assert mr_res.detected_language == "mr"

    # 6. Hinglish
    hing_res = service.detect_language("Maine half an hour pehle two rotis aur dal khaya.")
    assert hing_res.detected_language == "hi-Latn"
    assert hing_res.is_code_switched is True

def test_multilingual_intake_bengali():
    agent = MultilingualClinicalIntakeAgent()
    payload = MultilingualIntakePayload(
        spoken_or_written_text="আমি একটু আগে ভাত আর ডাল খেয়েছি। প্রায় আধ ঘণ্টা হয়েছে।",
        language="bn"
    )
    result = agent.process_intake(payload)
    
    assert result.detected_language == "bn"
    assert result.time_since_meal_minutes == 30
    assert result.requires_confirmation is True
    assert "ভাত" in result.confirmation_prompt_localized or "rice" in result.confirmation_prompt_localized or len(result.meal_items) >= 2
    
    food_names = [it.canonical_food for it in result.meal_items]
    assert "rice" in food_names
    assert "dal" in food_names
    assert result.estimated_carbohydrate_grams >= 50.0

def test_multilingual_intake_hindi():
    agent = MultilingualClinicalIntakeAgent()
    payload = MultilingualIntakePayload(
        spoken_or_written_text="मैंने आधे घंटे पहले दो रोटी और दाल खाई।",
        language="hi"
    )
    result = agent.process_intake(payload)
    
    assert result.detected_language == "hi"
    assert result.time_since_meal_minutes == 30
    food_names = [it.canonical_food for it in result.meal_items]
    assert "roti" in food_names
    assert "dal" in food_names
    
    # 2 rotis (30g) + 1 dal (15g) = 45g
    roti_item = next(it for it in result.meal_items if it.canonical_food == "roti")
    assert roti_item.quantity == 2.0
    assert result.estimated_carbohydrate_grams == 45.0

def test_multilingual_intake_tamil():
    agent = MultilingualClinicalIntakeAgent()
    payload = MultilingualIntakePayload(
        spoken_or_written_text="அரை மணி நேரத்திற்கு முன்பு சாதமும் சாம்பாரும் சாப்பிட்டேன்.",
        language="ta"
    )
    result = agent.process_intake(payload)
    
    assert result.detected_language == "ta"
    assert result.time_since_meal_minutes == 30
    food_names = [it.canonical_food for it in result.meal_items]
    assert "rice" in food_names
    assert "sambar" in food_names

def test_multilingual_clinical_equivalence():
    """
    Verifies that equivalent meals reported in different languages
    (Hindi 'दो रोटी और दाल' vs English 'two rotis and dal') produce equivalent
    canonical foods and carbohydrate estimates.
    """
    agent = MultilingualClinicalIntakeAgent()
    
    res_hi = agent.process_intake(MultilingualIntakePayload(
        spoken_or_written_text="मैंने आधे घंटे पहले दो रोटी और दाल खाई।",
        language="hi"
    ))
    res_en = agent.process_intake(MultilingualIntakePayload(
        spoken_or_written_text="I ate two rotis and dal about 30 minutes ago.",
        language="en"
    ))

    assert res_hi.time_since_meal_minutes == res_en.time_since_meal_minutes == 30
    assert res_hi.estimated_carbohydrate_grams == res_en.estimated_carbohydrate_grams == 45.0
    
    hi_foods = sorted([it.canonical_food for it in res_hi.meal_items])
    en_foods = sorted([it.canonical_food for it in res_en.meal_items])
    assert hi_foods == en_foods == ["dal", "roti"]

def test_multilingual_intake_ambiguity_handling():
    agent = MultilingualClinicalIntakeAgent()
    # No timing provided, small portion mentioned
    payload = MultilingualIntakePayload(
        spoken_or_written_text="I ate a small bowl of khichdi.",
        language="en"
    )
    result = agent.process_intake(payload)
    assert result.portion_size == "small"
    # Missing time triggers uncertainty
    assert "time_since_meal_minutes" in result.uncertain_fields
    assert result.requires_confirmation is True

def test_api_languages_endpoint():
    resp = client.get("/api/languages")
    assert resp.status_code == 200
    langs = resp.json()
    assert len(langs) >= 12
    codes = [l["code"] for l in langs]
    assert "bn" in codes
    assert "hi" in codes
    assert "ta" in codes
    assert "te" in codes
    assert "mr" in codes
    assert "gu" in codes
    assert "kn" in codes
    assert "ml" in codes
    assert "en" in codes

def test_api_language_detect_endpoint():
    resp = client.post("/api/language/detect", json={"text": "আমি ভাত খেয়েছি"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["detected_language"] == "bn"
    assert data["script"] == "Bengali"

def test_api_speech_synthesize_endpoint():
    resp = client.post("/api/speech/synthesize", json={
        "text": "আপনার রক্তে শর্করার মাত্রা স্থিতিশীল রয়েছে।",
        "language": "bn"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["language"] == "bn"
    assert data["audio_base64"] is not None
    assert len(data["audio_base64"]) > 50

def test_api_conversational_intake_and_confirmation_flow():
    """
    End-to-end integration test:
    1. Patient speaks/types in Bengali: 'আমি একটু আগে ভাত আর ডাল খেয়েছি। প্রায় আধ ঘণ্টা হয়েছে।'
    2. Endpoint returns MultilingualIntakeResult requiring confirmation.
    3. Patient confirms the intake via /intake/confirm.
    4. Digital Twin updates, XGBoost predicts, and localized Bengali summary is returned!
    """
    # 1. Conversational intake
    intake_resp = client.post("/api/patients/GT-0001/intake", json={
        "spoken_or_written_text": "আমি একটু আগে ভাত আর ডাল খেয়েছি। প্রায় আধ ঘণ্টা হয়েছে।",
        "language": "bn"
    })
    assert intake_resp.status_code == 200
    intake_data = intake_resp.json()
    assert "intake_id" in intake_data
    assert intake_data["detected_language"] == "bn"
    assert intake_data["requires_confirmation"] is True
    assert intake_data["time_since_meal_minutes"] == 30
    
    intake_id = intake_data["intake_id"]

    # 2. Patient confirms
    confirm_resp = client.post("/api/patients/GT-0001/intake/confirm", json={
        "intake_id": intake_id,
        "is_confirmed": True
    })
    assert confirm_resp.status_code == 200
    orch_data = confirm_resp.json()
    
    assert orch_data["patient_id"] == "GT-0001"
    assert orch_data["data_quality"]["is_valid"] is True
    assert orch_data["prediction"]["probability"] is not None
    assert "multilingual_summary" in orch_data
    assert orch_data["multilingual_summary"] is not None
    assert orch_data["multilingual_summary"]["language"] == "bn"
    assert len(orch_data["multilingual_summary"]["patient_message"]) > 0
    assert len(orch_data["multilingual_summary"]["spoken_message"]) > 0
    assert orch_data["multilingual_summary"]["audio_base64"] is not None

import base64
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Body, UploadFile, File, Form
from ..schemas.agent import (
    LanguageInfo,
    LanguageDetectionResponse,
    SpeechTranscriptionResponse,
    SpeechSynthesisRequest,
    SpeechSynthesisResponse
)
from ..services.multilingual_service import MultilingualService
from ..services.speech_service import SpeechService
from ..services.patient_service import update_patient_language, get_patient_profile

router = APIRouter(tags=["Multilingual & Speech AI Services"])
multilingual_service = MultilingualService()
speech_service = SpeechService()

@router.get("/languages", response_model=List[LanguageInfo])
def get_supported_languages():
    """
    Returns list of 13+ supported Indian languages, native scripts, sample phrases,
    and voice/STT capability indicators.
    """
    return multilingual_service.get_supported_languages()

@router.post("/language/detect", response_model=LanguageDetectionResponse)
def detect_language(payload: Dict[str, str] = Body(...)):
    """
    Detects language, native script, and code-switching from patient text or speech transcription.
    Distinguishes Bengali, Assamese, Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati,
    Malayalam, Punjabi, Odia, Urdu, English, and Romanized/Hinglish.
    """
    text = payload.get("text", "")
    return multilingual_service.detect_language(text)

@router.post("/speech/transcribe", response_model=SpeechTranscriptionResponse)
async def transcribe_speech(
    audio: Optional[UploadFile] = File(default=None),
    audio_base64: Optional[str] = Form(default=None),
    language: Optional[str] = Form(default="auto")
):
    """
    Transcribes patient voice speech.
    Accepts multipart audio file or base64-encoded audio.
    Integrates with configured cloud provider (Whisper) or local fallback.
    """
    audio_bytes = None
    if audio:
        audio_bytes = await audio.read()
    elif audio_base64:
        try:
            # Strip data url prefix if present
            raw_b64 = audio_base64.split(",")[-1]
            audio_bytes = base64.b64decode(raw_b64)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid base64 audio data: {e}")

    return speech_service.transcribe(
        audio_bytes=audio_bytes,
        language=language or "auto"
    )

@router.post("/speech/synthesize", response_model=SpeechSynthesisResponse)
def synthesize_speech(req: SpeechSynthesisRequest):
    """
    Generates spoken audio response for patient explanation or confirmation prompt
    in the requested Indian language. Returns playable base64 audio waveform.
    """
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Text to synthesize cannot be empty.")

    return speech_service.synthesize(text=req.text, language=req.language)

@router.put("/patients/{patient_id}/language")
def set_patient_language(patient_id: str, payload: Dict[str, str] = Body(...)):
    """
    Updates the persistent language preference for a patient.
    """
    lang = payload.get("language")
    if not lang:
        raise HTTPException(status_code=400, detail="Missing 'language' code.")

    patient = get_patient_profile(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found")

    success = update_patient_language(patient_id, lang)
    return {
        "status": "updated" if success else "failed",
        "patient_id": patient_id,
        "language": lang
    }

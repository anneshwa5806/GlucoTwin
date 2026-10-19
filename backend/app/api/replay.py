from fastapi import APIRouter, HTTPException, Query
from ..schemas.patient import ReplayStatus, TwinState
from ..services.twin_service import (
    advance_replay,
    pause_replay,
    reset_replay,
    get_replay_status
)

router = APIRouter(tags=["Streaming Replay"])

@router.post("/patients/{patient_id}/replay/start")
def start_replay(patient_id: str, step_minutes: int = Query(default=15, ge=5, le=60)):
    """Start or advance the continuous sensor streaming simulation."""
    try:
        new_state = advance_replay(patient_id, step_minutes)
        return {"status": "streaming", "twin_state": new_state}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/patients/{patient_id}/replay/pause")
def pause_replay_endpoint(patient_id: str):
    """Pause the simulated stream."""
    pause_replay(patient_id)
    return {"status": "paused"}

@router.post("/patients/{patient_id}/replay/reset")
def reset_replay_endpoint(patient_id: str):
    """Reset replay to the initial baseline point in time."""
    new_state = reset_replay(patient_id)
    return {"status": "reset", "twin_state": new_state}

@router.post("/patients/{patient_id}/replay/step")
def step_replay(patient_id: str, minutes: int = 15):
    """Advance the simulated telemetry by a single step (default 15 minutes)."""
    try:
        new_state = advance_replay(patient_id, minutes)
        return {"status": "stepped", "advanced_minutes": minutes, "twin_state": new_state}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.get("/patients/{patient_id}/replay/status", response_model=ReplayStatus)
def get_status(patient_id: str):
    """Get status of replay session."""
    status = get_replay_status(patient_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Replay session not found for patient {patient_id}")
    return status

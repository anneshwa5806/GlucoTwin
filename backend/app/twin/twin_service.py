"""
Compatibility shim redirecting legacy app.twin.twin_service calls
to app.services.twin_service.
"""
from ..services.twin_service import (
    update_twin_state,
    advance_replay,
    pause_replay,
    reset_replay,
    simulate_scenario
)

__all__ = [
    "update_twin_state",
    "advance_replay",
    "pause_replay",
    "reset_replay",
    "simulate_scenario"
]

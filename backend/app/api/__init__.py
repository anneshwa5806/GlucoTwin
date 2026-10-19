from fastapi import APIRouter
from .patients import router as patients_router
from .predictions import router as predictions_router
from .replay import router as replay_router
from .multilingual import router as multilingual_router

api_router = APIRouter(prefix="/api")
api_router.include_router(patients_router)
api_router.include_router(predictions_router)
api_router.include_router(replay_router)
api_router.include_router(multilingual_router)

__all__ = ["api_router"]

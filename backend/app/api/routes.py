"""
Compatibility shim redirecting legacy app.api.routes calls to app.api.api_router.
"""
from . import api_router as router

__all__ = ["router"]

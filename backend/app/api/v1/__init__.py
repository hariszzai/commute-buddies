from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.profile import router as profile_router
from app.api.v1.commutes import router as commutes_router
from app.api.v1.matches import router as matches_router
from app.api.v1.connections import router as connections_router
from app.api.v1.messages import router as messages_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(profile_router)
api_router.include_router(commutes_router)
api_router.include_router(matches_router)
api_router.include_router(connections_router)
api_router.include_router(messages_router)

__all__ = ["api_router"]

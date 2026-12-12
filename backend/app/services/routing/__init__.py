from app.config import settings
from app.services.routing.base import IRoutingService, RouteResult
from app.services.routing.mock_service import MockRoutingService
from app.services.routing.osrm_service import OSRMRoutingService

def get_routing_service() -> IRoutingService:
    if settings.ROUTING_PROVIDER == "mock":
        return MockRoutingService()
    return OSRMRoutingService()

__all__ = ["IRoutingService", "RouteResult", "MockRoutingService", "OSRMRoutingService", "get_routing_service"]

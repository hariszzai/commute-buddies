import httpx
import logging
from app.config import settings
from app.services.routing.base import IRoutingService, RouteResult
from app.services.routing.mock_service import MockRoutingService

logger = logging.getLogger(__name__)

class OSRMRoutingService(IRoutingService):
    def __init__(self, base_url: str = settings.OSRM_BASE_URL):
        self.base_url = base_url.rstrip("/")
        self.fallback = MockRoutingService()

    async def get_route(
        self,
        origin_lat: float,
        origin_lng: float,
        dest_lat: float,
        dest_lng: float
    ) -> RouteResult:
        """Fetch actual road routing polyline from OSRM."""
        url = f"{self.base_url}/route/v1/driving/{origin_lng},{origin_lat};{dest_lng},{dest_lat}"
        params = {
            "overview": "full",
            "geometries": "geojson",
            "steps": "false"
        }

        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                response = await client.get(url, params=params)
                if response.status_code == 200:
                    data = response.json()
                    routes = data.get("routes", [])
                    if routes:
                        primary_route = routes[0]
                        # OSRM geojson returns coordinates as [lng, lat]
                        # Convert to Leaflet standard [lat, lng]
                        coords = primary_route["geometry"]["coordinates"]
                        lat_lng_coords = [[pt[1], pt[0]] for pt in coords]
                        dist_km = round(primary_route.get("distance", 0) / 1000.0, 1)
                        dur_mins = round(primary_route.get("duration", 0) / 60.0, 0)
                        
                        return RouteResult(
                            geometry=lat_lng_coords,
                            distance_km=dist_km,
                            duration_mins=dur_mins,
                            summary=primary_route.get("legs", [{}])[0].get("summary", "OSRM Route")
                        )
                logger.warning(f"OSRM returned status {response.status_code}, falling back to corridor router.")
        except Exception as e:
            logger.info(f"OSRM unavailable ({e}), using NCR corridor routing service.")

        return await self.fallback.get_route(origin_lat, origin_lng, dest_lat, dest_lng)

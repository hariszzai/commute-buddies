from abc import ABC, abstractmethod
from typing import List
from pydantic import BaseModel

class RouteResult(BaseModel):
    geometry: List[List[float]]  # List of [lat, lng] points
    distance_km: float
    duration_mins: float
    summary: str = ""

class IRoutingService(ABC):
    @abstractmethod
    async def get_route(
        self,
        origin_lat: float,
        origin_lng: float,
        dest_lat: float,
        dest_lng: float
    ) -> RouteResult:
        """Calculate a driving/commute route between origin and destination."""
        pass

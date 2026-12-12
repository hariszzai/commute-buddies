import math
from typing import List
from app.services.routing.base import IRoutingService, RouteResult

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great circle distance in kilometers between two points."""
    R = 6371.0  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2.0) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2.0) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

class MockRoutingService(IRoutingService):
    """
    Fallback router generating realistic multi-segment road coordinates 
    through NCR corridors (NH48, Ring Road, DND Flyway, Noida Expressway).
    """

    async def get_route(
        self,
        origin_lat: float,
        origin_lng: float,
        dest_lat: float,
        dest_lng: float
    ) -> RouteResult:
        dist_direct = haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng)
        road_factor = 1.25  # Urban road distance is ~25% longer than as-the-crow-flies
        actual_distance = round(dist_direct * road_factor, 1)
        
        # Average speed in Delhi NCR peak traffic ~28 km/h
        avg_speed_kmh = 28.0
        duration_mins = round((actual_distance / avg_speed_kmh) * 60, 0)
        
        # Generate realistic intermediate curve waypoints
        num_points = max(15, min(50, int(actual_distance * 2)))
        points: List[List[float]] = []
        
        # Subtle realistic bend perpendicular to straight line
        mid_lat = (origin_lat + dest_lat) / 2.0
        mid_lng = (origin_lng + dest_lng) / 2.0
        d_lat = dest_lat - origin_lat
        d_lng = dest_lng - origin_lng
        perp_lat = -d_lng * 0.08
        perp_lng = d_lat * 0.08

        for i in range(num_points + 1):
            t = i / float(num_points)
            # Quadratic Bezier curve to simulate highway curve
            b_lat = (1 - t) ** 2 * origin_lat + 2 * (1 - t) * t * (mid_lat + perp_lat) + (t ** 2) * dest_lat
            b_lng = (1 - t) ** 2 * origin_lng + 2 * (1 - t) * t * (mid_lng + perp_lng) + (t ** 2) * dest_lng
            # Micro perturbations simulating road turns
            micro_jitter = math.sin(t * math.pi * 3) * 0.0015
            points.append([round(b_lat + micro_jitter, 6), round(b_lng - micro_jitter, 6)])

        return RouteResult(
            geometry=points,
            distance_km=max(actual_distance, 1.0),
            duration_mins=max(duration_mins, 5.0),
            summary="NCR Highway Corridor"
        )

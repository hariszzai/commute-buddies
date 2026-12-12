import math
from typing import List, Optional, Tuple, Dict, Any
from app.models.commute import CommuteRoute
from app.models.profile import Profile
from app.models.user import User

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great circle distance in kilometers between two coordinates."""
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

def point_to_segment_distance(
    p_lat: float, p_lng: float,
    a_lat: float, a_lng: float,
    b_lat: float, b_lng: float
) -> Tuple[float, float, float]:
    """
    Returns (distance_km, proj_lat, proj_lng) from point P to segment AB.
    Uses equirectangular projection approximation for local urban segments.
    """
    dx = (b_lng - a_lng) * math.cos(math.radians((a_lat + b_lat) / 2.0))
    dy = b_lat - a_lat
    seg_len_sq = dx * dx + dy * dy

    if seg_len_sq == 0:
        return haversine_distance(p_lat, p_lng, a_lat, a_lng), a_lat, a_lng

    p_dx = (p_lng - a_lng) * math.cos(math.radians((a_lat + b_lat) / 2.0))
    p_dy = p_lat - a_lat

    t = max(0.0, min(1.0, (p_dx * dx + p_dy * dy) / seg_len_sq))
    proj_lat = a_lat + t * (b_lat - a_lat)
    proj_lng = a_lng + t * (b_lng - a_lng)
    dist = haversine_distance(p_lat, p_lng, proj_lat, proj_lng)
    return dist, proj_lat, proj_lng

def min_distance_to_polyline(p_lat: float, p_lng: float, polyline: List[List[float]]) -> Tuple[float, float, float]:
    """Finds minimum distance in km from point P to a polyline, and the closest projected point."""
    min_dist = float("inf")
    closest_lat, closest_lng = polyline[0][0], polyline[0][1]

    for i in range(len(polyline) - 1):
        a_lat, a_lng = polyline[i][0], polyline[i][1]
        b_lat, b_lng = polyline[i+1][0], polyline[i+1][1]
        d, pr_lat, pr_lng = point_to_segment_distance(p_lat, p_lng, a_lat, a_lng, b_lat, b_lng)
        if d < min_dist:
            min_dist = d
            closest_lat, closest_lng = pr_lat, pr_lng

    return min_dist, closest_lat, closest_lng

def time_str_to_minutes(time_str: str) -> int:
    """Convert 'HH:MM' string to minutes from midnight."""
    try:
        parts = time_str.split(":")
        return int(parts[0]) * 60 + int(parts[1])
    except Exception:
        return 510  # default 08:30

class MatchBreakdown:
    def __init__(
        self,
        overall_score: int,
        route_overlap_pct: float,
        time_difference_mins: int,
        shared_distance_km: float,
        shared_corridor_geometry: List[List[float]],
        pickup_point: Optional[List[float]],
        dropoff_point: Optional[List[float]],
        shared_interests: List[str],
        compatibility_reasons: List[str]
    ):
        self.overall_score = overall_score
        self.route_overlap_pct = route_overlap_pct
        self.time_difference_mins = time_difference_mins
        self.shared_distance_km = shared_distance_km
        self.shared_corridor_geometry = shared_corridor_geometry
        self.pickup_point = pickup_point
        self.dropoff_point = dropoff_point
        self.shared_interests = shared_interests
        self.compatibility_reasons = compatibility_reasons

    def to_dict(self) -> Dict[str, Any]:
        return {
            "overall_score": self.overall_score,
            "route_overlap_percentage": round(self.route_overlap_pct, 1),
            "time_difference_minutes": self.time_difference_mins,
            "shared_distance_km": round(self.shared_distance_km, 1),
            "shared_corridor_geometry": self.shared_corridor_geometry,
            "pickup_point": self.pickup_point,
            "dropoff_point": self.dropoff_point,
            "shared_interests": self.shared_interests,
            "compatibility_reasons": self.compatibility_reasons,
        }

class RouteMatchingEngine:
    """
    High-performance route-based matching engine.
    Calculates pure spatial corridor overlaps, direction alignment,
    schedule synergy, and social compatibility.
    """

    # Maximum distance (km) to be considered part of the shared transit corridor
    CORRIDOR_BUFFER_KM = 2.0

    @classmethod
    def calculate_direction_similarity(cls, route_a: CommuteRoute, route_b: CommuteRoute) -> float:
        """
        Cosine similarity of general commute vectors.
        Checks that both commuters are heading in the same general direction.
        """
        vec_a_lat = route_a.destination_lat - route_a.origin_lat
        vec_a_lng = route_a.destination_lng - route_a.origin_lng
        vec_b_lat = route_b.destination_lat - route_b.origin_lat
        vec_b_lng = route_b.destination_lng - route_b.origin_lng

        mag_a = math.sqrt(vec_a_lat**2 + vec_a_lng**2)
        mag_b = math.sqrt(vec_b_lat**2 + vec_b_lng**2)

        if mag_a == 0 or mag_b == 0:
            return 0.0

        dot = (vec_a_lat * vec_b_lat) + (vec_a_lng * vec_b_lng)
        cosine = dot / (mag_a * mag_b)
        return max(0.0, cosine)

    @classmethod
    def compute_corridor_overlap(
        cls,
        route_a: CommuteRoute,
        route_b: CommuteRoute
    ) -> Tuple[float, float, List[List[float]], Optional[List[float]], Optional[List[float]]]:
        """
        Computes the shared road corridor, overlap percentage, 
        shared distance, and suggested pickup/dropoff points.
        """
        geom_a = route_a.route_geometry or [
            [route_a.origin_lat, route_a.origin_lng],
            [route_a.destination_lat, route_a.destination_lng]
        ]
        geom_b = route_b.route_geometry or [
            [route_b.origin_lat, route_b.origin_lng],
            [route_b.destination_lat, route_b.destination_lng]
        ]

        if len(geom_a) < 2 or len(geom_b) < 2:
            return 0.0, 0.0, [], None, None

        # Check directional alignment
        dir_sim = cls.calculate_direction_similarity(route_a, route_b)
        if dir_sim < 0.4:
            return 0.0, 0.0, [], None, None

        # Check what fraction of Route B points fall within buffer of Route A
        pts_b_in_a = 0
        shared_corridor_points: List[List[float]] = []
        for pt in geom_b:
            dist, _, _ = min_distance_to_polyline(pt[0], pt[1], geom_a)
            if dist <= cls.CORRIDOR_BUFFER_KM:
                pts_b_in_a += 1
                shared_corridor_points.append(pt)

        # Check what fraction of Route A points fall within buffer of Route B
        pts_a_in_b = 0
        for pt in geom_a:
            dist, _, _ = min_distance_to_polyline(pt[0], pt[1], geom_b)
            if dist <= cls.CORRIDOR_BUFFER_KM:
                pts_a_in_b += 1

        ratio_b = pts_b_in_a / max(1, len(geom_b))
        ratio_a = pts_a_in_b / max(1, len(geom_a))

        overlap_pct = min(100.0, max(0.0, ((ratio_a + ratio_b) / 2.0) * 100.0))

        # Modulate by direction similarity
        overlap_pct *= dir_sim

        min_total_dist = min(route_a.distance_km, route_b.distance_km)
        shared_dist_km = (overlap_pct / 100.0) * min_total_dist

        # If too few corridor points, generate midpoint segment
        if len(shared_corridor_points) < 2 and overlap_pct > 25:
            shared_corridor_points = geom_b[:max(2, len(geom_b)//2)]

        # Find pickup on Route A corridor closest to User B origin
        _, p_lat, p_lng = min_distance_to_polyline(route_b.origin_lat, route_b.origin_lng, geom_a)
        # Find dropoff on Route A corridor closest to User B destination
        _, d_lat, d_lng = min_distance_to_polyline(route_b.destination_lat, route_b.destination_lng, geom_a)

        pickup_pt = [round(p_lat, 6), round(p_lng, 6)]
        dropoff_pt = [round(d_lat, 6), round(d_lng, 6)]

        return overlap_pct, shared_dist_km, shared_corridor_points, pickup_pt, dropoff_pt

    @classmethod
    def evaluate_match(
        cls,
        user_a: User,
        route_a: CommuteRoute,
        user_b: User,
        route_b: CommuteRoute
    ) -> Optional[MatchBreakdown]:
        """
        Evaluate full compatibility between two commuters.
        Returns MatchBreakdown or None if constraints fail.
        """
        if user_a.id == user_b.id:
            return None

        # Check commute types compatibility
        if route_a.commute_type != "flexible" and route_b.commute_type != "flexible":
            if route_a.commute_type != route_b.commute_type:
                return None

        prof_a: Optional[Profile] = user_a.profile
        prof_b: Optional[Profile] = user_b.profile

        # Women-only preference check
        if prof_a and prof_a.women_only_preference:
            if not prof_b or (prof_b.gender or "").lower() != "female":
                return None
        if prof_b and prof_b.women_only_preference:
            if not prof_a or (prof_a.gender or "").lower() != "female":
                return None

        # 1. Spatial Corridor Overlap
        overlap_pct, shared_km, shared_coords, pickup, dropoff = cls.compute_corridor_overlap(route_a, route_b)
        if overlap_pct < 15.0:
            return None

        # 2. Timing Alignment
        mins_a = time_str_to_minutes(route_a.departure_time)
        mins_b = time_str_to_minutes(route_b.departure_time)
        diff_mins = abs(mins_a - mins_b)

        max_tolerance = max(route_a.time_tolerance_minutes, route_b.time_tolerance_minutes, 30)
        if diff_mins > max_tolerance + 15:
            return None

        if diff_mins <= 10:
            time_score = 100.0
        elif diff_mins <= 20:
            time_score = 85.0
        elif diff_mins <= 30:
            time_score = 70.0
        elif diff_mins <= 45:
            time_score = 50.0
        else:
            time_score = 25.0

        # Schedule / Days of week overlap
        days_a = set(route_a.days_of_week or [1, 2, 3, 4, 5])
        days_b = set(route_b.days_of_week or [1, 2, 3, 4, 5])
        shared_days = days_a.intersection(days_b)
        day_overlap_ratio = len(shared_days) / max(1, len(days_a.union(days_b)))

        # 3. Role & Mode Synergy
        role_a = (route_a.carpool_role or (prof_a.carpool_role if prof_a else "both")).lower()
        role_b = (route_b.carpool_role or (prof_b.carpool_role if prof_b else "both")).lower()

        if (role_a == "driver" and role_b == "passenger") or (role_a == "passenger" and role_b == "driver"):
            role_score = 100.0
        elif role_a in ["both", "companion"] or role_b in ["both", "companion"]:
            role_score = 90.0
        elif role_a == "driver" and role_b == "driver":
            role_score = 75.0
        else:
            role_score = 70.0

        # 4. Social & Interests Synergy
        interests_a = set(prof_a.interests if prof_a and prof_a.interests else [])
        interests_b = set(prof_b.interests if prof_b and prof_b.interests else [])
        shared_interests = list(interests_a.intersection(interests_b))
        
        interest_score = min(100.0, len(shared_interests) * 25.0)

        # 5. Composite Score Calculation
        overall_score = (
            0.50 * overlap_pct
            + 0.25 * time_score
            + 0.10 * (day_overlap_ratio * 100.0)
            + 0.10 * role_score
            + 0.05 * interest_score
        )
        overall_score_int = int(round(min(100.0, max(1.0, overall_score))))

        reasons = [
            f"{round(overlap_pct)}% route overlap along shared corridor ({round(shared_km, 1)} km)",
            f"Departure times align within {diff_mins} mins ({route_a.departure_time} vs {route_b.departure_time})"
        ]

        if len(shared_days) >= 4:
            reasons.append(f"Matching commute schedule ({len(shared_days)} days/week)")

        if (role_a == "driver" and role_b == "passenger") or (role_a == "passenger" and role_b == "driver"):
            reasons.append("Ideal Carpool Match: Driver + Passenger synergy")
        elif role_a == "both" and role_b == "both":
            reasons.append("Can alternate driving duties")

        if shared_interests:
            reasons.append(f"Shared interests: {', '.join(shared_interests[:3])}")

        if prof_b and prof_b.profession:
            reasons.append(f"Professional connection: {prof_b.profession}")

        return MatchBreakdown(
            overall_score=overall_score_int,
            route_overlap_pct=overlap_pct,
            time_difference_mins=diff_mins,
            shared_distance_km=shared_km,
            shared_corridor_geometry=shared_coords,
            pickup_point=pickup,
            dropoff_point=dropoff,
            shared_interests=shared_interests,
            compatibility_reasons=reasons
        )

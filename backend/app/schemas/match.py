from typing import List, Optional
from pydantic import BaseModel
from app.schemas.user import UserBrief
from app.schemas.commute import CommuteResponse

class MatchResponse(BaseModel):
    user: UserBrief
    buddy_route: CommuteResponse
    overall_score: int
    route_overlap_percentage: float
    time_difference_minutes: int
    shared_distance_km: float
    shared_corridor_geometry: List[List[float]]
    pickup_point: Optional[List[float]] = None
    dropoff_point: Optional[List[float]] = None
    shared_interests: List[str]
    compatibility_reasons: List[str]
    connection_status: Optional[str] = None
    connection_id: Optional[int] = None

    class Config:
        from_attributes = True

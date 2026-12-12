from typing import Optional, List
from pydantic import BaseModel, Field

class CommuteBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    commute_type: str = "morning"  # "morning", "evening", "flexible"
    origin_name: str
    origin_lat: float
    origin_lng: float
    destination_name: str
    destination_lat: float
    destination_lng: float
    departure_time: str  # "HH:MM" e.g., "08:30"
    time_tolerance_minutes: int = 30
    days_of_week: List[int] = Field(default_factory=lambda: [1, 2, 3, 4, 5])
    transport_mode: str = "car"  # "car", "metro", "cab", "any"
    carpool_role: str = "both"  # "driver", "passenger", "both"

class CommuteCreate(CommuteBase):
    pass

class CommuteUpdate(BaseModel):
    title: Optional[str] = None
    commute_type: Optional[str] = None
    origin_name: Optional[str] = None
    origin_lat: Optional[float] = None
    origin_lng: Optional[float] = None
    destination_name: Optional[str] = None
    destination_lat: Optional[float] = None
    destination_lng: Optional[float] = None
    departure_time: Optional[str] = None
    time_tolerance_minutes: Optional[int] = None
    days_of_week: Optional[List[int]] = None
    transport_mode: Optional[str] = None
    carpool_role: Optional[str] = None
    is_active: Optional[bool] = None

class CommuteResponse(CommuteBase):
    id: int
    user_id: int
    route_geometry: Optional[List[List[float]]] = None
    distance_km: float
    estimated_duration_mins: float
    is_active: bool

    class Config:
        from_attributes = True

import datetime
from typing import Optional
from pydantic import BaseModel
from app.schemas.user import UserBrief

class ConnectionCreate(BaseModel):
    receiver_id: int
    intro_note: Optional[str] = None
    overlap_percentage: Optional[float] = None
    match_score: Optional[float] = None

class ConnectionUpdate(BaseModel):
    status: str  # "accepted", "rejected", "cancelled"

class ConnectionResponse(BaseModel):
    id: int
    requester_id: int
    receiver_id: int
    status: str
    intro_note: Optional[str] = None
    overlap_percentage: Optional[float] = None
    match_score: Optional[float] = None
    created_at: datetime.datetime
    updated_at: datetime.datetime
    other_user: Optional[UserBrief] = None

    class Config:
        from_attributes = True

from typing import Optional, List
from pydantic import BaseModel, Field

class ProfileBase(BaseModel):
    avatar_url: Optional[str] = None
    age_range: Optional[str] = None
    profession: Optional[str] = None
    company: Optional[str] = None
    short_bio: Optional[str] = None
    interests: List[str] = Field(default_factory=list)
    preferred_modes: List[str] = Field(default_factory=lambda: ["carpool", "metro"])
    carpool_role: str = "both"
    music_preference: str = "flexible"
    chat_preference: str = "moderate"
    smoking_allowed: bool = False
    gender: Optional[str] = None
    women_only_preference: bool = False
    phone_number: Optional[str] = None

class ProfileUpdate(ProfileBase):
    pass

class ProfileResponse(ProfileBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

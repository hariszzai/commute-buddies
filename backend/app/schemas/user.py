import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr
from app.schemas.profile import ProfileResponse

class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_verified: bool = False
    auth_provider: str = "local"
    created_at: datetime.datetime
    profile: Optional[ProfileResponse] = None

    class Config:
        from_attributes = True

class UserBrief(BaseModel):
    id: int
    full_name: str
    email: str
    is_verified: bool = False
    auth_provider: str = "local"
    profile: Optional[ProfileResponse] = None

    class Config:
        from_attributes = True

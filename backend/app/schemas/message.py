import datetime
from pydantic import BaseModel, Field

class MessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)

class MessageResponse(BaseModel):
    id: int
    connection_id: int
    sender_id: int
    receiver_id: int
    content: str
    is_read: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

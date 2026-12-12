import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    avatar_url = Column(String(500), nullable=True)
    age_range = Column(String(50), nullable=True)
    profession = Column(String(100), nullable=True)
    company = Column(String(100), nullable=True)
    short_bio = Column(Text, nullable=True)
    interests = Column(JSON, default=list, nullable=False)  # List of interest tags
    
    # Commute preferences
    preferred_modes = Column(JSON, default=lambda: ["carpool", "metro"], nullable=False)
    carpool_role = Column(String(50), default="both", nullable=False)  # "driver", "passenger", "both", "companion"
    music_preference = Column(String(50), default="flexible", nullable=False)  # "love_music", "podcasts", "quiet", "flexible"
    chat_preference = Column(String(50), default="moderate", nullable=False)  # "talkative", "moderate", "quiet"
    smoking_allowed = Column(Boolean, default=False, nullable=False)
    gender = Column(String(50), nullable=True)
    women_only_preference = Column(Boolean, default=False, nullable=False)
    phone_number = Column(String(30), nullable=True)

    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.datetime.utcnow,
        onupdate=datetime.datetime.utcnow,
        nullable=False
    )

    # Relationships
    user = relationship("User", back_populates="profile")

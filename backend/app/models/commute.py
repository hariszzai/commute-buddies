import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class CommuteRoute(Base):
    __tablename__ = "commute_routes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    title = Column(String(200), nullable=False)
    commute_type = Column(String(50), default="morning", nullable=False)  # "morning", "evening", "flexible"
    
    origin_name = Column(String(255), nullable=False)
    origin_lat = Column(Float, nullable=False)
    origin_lng = Column(Float, nullable=False)
    
    destination_name = Column(String(255), nullable=False)
    destination_lat = Column(Float, nullable=False)
    destination_lng = Column(Float, nullable=False)
    
    departure_time = Column(String(10), nullable=False)  # "HH:MM" e.g., "08:30"
    time_tolerance_minutes = Column(Integer, default=30, nullable=False)  # window +/- minutes
    days_of_week = Column(JSON, default=lambda: [1, 2, 3, 4, 5], nullable=False)  # 1=Mon, 7=Sun
    
    transport_mode = Column(String(50), default="car", nullable=False)  # "car", "metro", "cab", "any"
    carpool_role = Column(String(50), default="both", nullable=False)  # "driver", "passenger", "both"
    
    route_geometry = Column(JSON, nullable=True)  # List of [lat, lng] pairs representing road polyline
    distance_km = Column(Float, default=0.0, nullable=False)
    estimated_duration_mins = Column(Float, default=0.0, nullable=False)
    
    is_active = Column(Boolean, default=True, nullable=False, index=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.datetime.utcnow,
        onupdate=datetime.datetime.utcnow,
        nullable=False
    )

    # Relationships
    user = relationship("User", back_populates="commutes")

from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "Commute Buddies"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "commute_buddies_super_secret_jwt_key_2026_ncr_delhi")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # SQLite by default (use /tmp on Vercel since deployment fs is read-only), switchable to PostgreSQL via env var
    _default_db: str = "sqlite:////tmp/commute_buddies.db" if os.getenv("VERCEL") else "sqlite:///./commute_buddies.db"
    DATABASE_URL: str = os.getenv("DATABASE_URL", _default_db)
    
    # Routing Service
    OSRM_BASE_URL: str = os.getenv("OSRM_BASE_URL", "https://router.project-osrm.org")
    ROUTING_PROVIDER: str = os.getenv("ROUTING_PROVIDER", "osrm")  # "osrm" or "mock"
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*"
    ]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()

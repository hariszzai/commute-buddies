from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.api.v1 import api_router
from app.services.seed_data import seed_sample_commuters
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("commute_buddies")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Route-based commute companion & carpooling platform for Delhi NCR professionals.",
    version="1.0.0"
)

def ensure_schema_columns():
    try:
        with engine.connect() as conn:
            cols = [row[1] for row in conn.exec_driver_sql("PRAGMA table_info(users)").fetchall()]
            if cols:
                if "is_verified" not in cols:
                    conn.exec_driver_sql("ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT 0")
                if "auth_provider" not in cols:
                    conn.exec_driver_sql("ALTER TABLE users ADD COLUMN auth_provider VARCHAR(50) DEFAULT 'local'")
                if "google_id" not in cols:
                    conn.exec_driver_sql("ALTER TABLE users ADD COLUMN google_id VARCHAR(255)")
                conn.commit()
    except Exception as e:
        logger.warning(f"Schema column check: {e}")

@app.on_event("startup")
async def startup_event():
    logger.info("Initializing database schema...")
    Base.metadata.create_all(bind=engine)
    ensure_schema_columns()
    
    # Auto-seed sample commuters for realistic NCR demonstrations
    db = SessionLocal()
    try:
        await seed_sample_commuters(db)
        logger.info("NCR commute sample dataset ready.")
    except Exception as e:
        logger.warning(f"Seed commuters notice: {e}")
    finally:
        db.close()

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": "1.0.0"
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API",
        "docs_url": "/docs",
        "health_check": "/health"
    }

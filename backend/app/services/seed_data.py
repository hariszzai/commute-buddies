from sqlalchemy.orm import Session
from app.models.user import User
from app.models.profile import Profile
from app.models.commute import CommuteRoute
from app.services.auth_service import hash_password
from app.services.routing.mock_service import MockRoutingService
import asyncio

async def seed_sample_commuters(db: Session):
    """Seed realistic Delhi NCR commuters if database is empty."""
    if db.query(User).count() > 0:
        return

    router = MockRoutingService()
    
    commuters_data = [
        {
            "full_name": "Aarav Sharma",
            "email": "aarav@example.com",
            "password": "Password123!",
            "profile": {
                "profession": "Staff Frontend Architect",
                "company": "Fintech Labs",
                "short_bio": "Driving daily from Indirapuram to Cyber City. Love tech podcasts, EV discussions, and indie rock.",
                "interests": ["Tech", "Podcasts", "Startups", "Cricket", "Rock Music"],
                "preferred_modes": ["carpool"],
                "carpool_role": "driver",
                "music_preference": "podcasts",
                "chat_preference": "moderate",
                "smoking_allowed": False,
                "gender": "male"
            },
            "commute": {
                "title": "Morning Highway Commute to Cyber City",
                "commute_type": "morning",
                "origin_name": "Habitat Centre, Indirapuram, Ghaziabad",
                "origin_lat": 28.6385,
                "origin_lng": 77.3695,
                "destination_name": "DLF Cyber City, Building 10, Gurgaon",
                "destination_lat": 28.4950,
                "destination_lng": 77.0895,
                "departure_time": "08:30",
                "time_tolerance_minutes": 25,
                "days_of_week": [1, 2, 3, 4, 5],
                "transport_mode": "car",
                "carpool_role": "driver"
            }
        },
        {
            "full_name": "Priya Malhotra",
            "email": "priya@example.com",
            "password": "Password123!",
            "profile": {
                "profession": "Senior Product Designer",
                "company": "DesignHub",
                "short_bio": "Looking for friendly commuters travelling from Vaishali to Cyber City. Prefer good conversation and punctuality.",
                "interests": ["Design", "Startups", "Podcasts", "Coffee", "Books"],
                "preferred_modes": ["carpool", "cab"],
                "carpool_role": "passenger",
                "music_preference": "love_music",
                "chat_preference": "talkative",
                "smoking_allowed": False,
                "gender": "female"
            },
            "commute": {
                "title": "Daily Ride to Cyber Hub",
                "commute_type": "morning",
                "origin_name": "Sector 4, Vaishali, Ghaziabad",
                "origin_lat": 28.6480,
                "origin_lng": 77.3410,
                "destination_name": "Cyber Hub, DLF Phase 2, Gurgaon",
                "destination_lat": 28.4980,
                "destination_lng": 77.0920,
                "departure_time": "08:35",
                "time_tolerance_minutes": 20,
                "days_of_week": [1, 2, 3, 4, 5],
                "transport_mode": "car",
                "carpool_role": "passenger"
            }
        },
        {
            "full_name": "Rohan Verma",
            "email": "rohan@example.com",
            "password": "Password123!",
            "profile": {
                "profession": "Principal Data Scientist",
                "company": "Cognitive AI",
                "short_bio": "Commuting from Noida 62 to Golf Course Road. Open to sharing cab or carpool.",
                "interests": ["AI", "Tech", "Running", "Formula 1"],
                "preferred_modes": ["carpool", "cab"],
                "carpool_role": "both",
                "music_preference": "flexible",
                "chat_preference": "moderate",
                "smoking_allowed": False,
                "gender": "male"
            },
            "commute": {
                "title": "Noida to Golf Course Road Corridor",
                "commute_type": "morning",
                "origin_name": "Stellar IT Park, Sector 62, Noida",
                "origin_lat": 28.6280,
                "origin_lng": 77.3660,
                "destination_name": "One Horizon Center, Golf Course Rd, Gurgaon",
                "destination_lat": 28.4720,
                "destination_lng": 77.0980,
                "departure_time": "08:45",
                "time_tolerance_minutes": 30,
                "days_of_week": [1, 2, 3, 4, 5],
                "transport_mode": "car",
                "carpool_role": "both"
            }
        },
        {
            "full_name": "Ananya Gupta",
            "email": "ananya@example.com",
            "password": "Password123!",
            "profile": {
                "profession": "VP of Growth & Marketing",
                "company": "Nexus Health",
                "short_bio": "Driving my sedan from South Ext to Cyber City. Non-smoker, clean car, love podcasts on business & tech.",
                "interests": ["Startups", "Podcasts", "Books", "Yoga"],
                "preferred_modes": ["carpool"],
                "carpool_role": "driver",
                "music_preference": "podcasts",
                "chat_preference": "moderate",
                "smoking_allowed": False,
                "gender": "female"
            },
            "commute": {
                "title": "South Delhi to Gurgaon Morning Commute",
                "commute_type": "morning",
                "origin_name": "South Extension Part 2, New Delhi",
                "origin_lat": 28.5680,
                "origin_lng": 77.2210,
                "destination_name": "DLF Cyber City, Building 10, Gurgaon",
                "destination_lat": 28.4950,
                "destination_lng": 77.0895,
                "departure_time": "08:40",
                "time_tolerance_minutes": 20,
                "days_of_week": [1, 2, 3, 4, 5],
                "transport_mode": "car",
                "carpool_role": "driver"
            }
        },
        {
            "full_name": "Vikramaditya Rao",
            "email": "vikram@example.com",
            "password": "Password123!",
            "profile": {
                "profession": "Cloud Infrastructure Engineer",
                "company": "Apex Cloud",
                "short_bio": "Dwarka to Cyber City daily commuter. Usually take Metro or shared cab, happy to travel together.",
                "interests": ["Cloud", "Gaming", "Cricket", "Tech"],
                "preferred_modes": ["metro", "cab"],
                "carpool_role": "companion",
                "music_preference": "love_music",
                "chat_preference": "moderate",
                "smoking_allowed": False,
                "gender": "male"
            },
            "commute": {
                "title": "Dwarka Expressway to Cyber City",
                "commute_type": "morning",
                "origin_name": "Dwarka Sector 21, New Delhi",
                "origin_lat": 28.5520,
                "origin_lng": 77.0580,
                "destination_name": "DLF Cyber City, Building 5, Gurgaon",
                "destination_lat": 28.4930,
                "destination_lng": 77.0910,
                "departure_time": "08:50",
                "time_tolerance_minutes": 25,
                "days_of_week": [1, 2, 3, 4, 5],
                "transport_mode": "cab",
                "carpool_role": "companion"
            }
        }
    ]

    for item in commuters_data:
        user = User(
            email=item["email"],
            hashed_password=hash_password(item["password"]),
            full_name=item["full_name"],
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        prof_data = item["profile"]
        profile = Profile(
            user_id=user.id,
            profession=prof_data.get("profession"),
            company=prof_data.get("company"),
            short_bio=prof_data.get("short_bio"),
            interests=prof_data.get("interests", []),
            preferred_modes=prof_data.get("preferred_modes", ["carpool"]),
            carpool_role=prof_data.get("carpool_role", "both"),
            music_preference=prof_data.get("music_preference", "flexible"),
            chat_preference=prof_data.get("chat_preference", "moderate"),
            smoking_allowed=prof_data.get("smoking_allowed", False),
            gender=prof_data.get("gender")
        )
        db.add(profile)

        c_data = item["commute"]
        calc = await router.get_route(
            c_data["origin_lat"],
            c_data["origin_lng"],
            c_data["destination_lat"],
            c_data["destination_lng"]
        )

        commute = CommuteRoute(
            user_id=user.id,
            title=c_data["title"],
            commute_type=c_data["commute_type"],
            origin_name=c_data["origin_name"],
            origin_lat=c_data["origin_lat"],
            origin_lng=c_data["origin_lng"],
            destination_name=c_data["destination_name"],
            destination_lat=c_data["destination_lat"],
            destination_lng=c_data["destination_lng"],
            departure_time=c_data["departure_time"],
            time_tolerance_minutes=c_data["time_tolerance_minutes"],
            days_of_week=c_data["days_of_week"],
            transport_mode=c_data["transport_mode"],
            carpool_role=c_data["carpool_role"],
            route_geometry=calc.geometry,
            distance_km=calc.distance_km,
            estimated_duration_mins=calc.duration_mins,
            is_active=True
        )
        db.add(commute)
        db.commit()

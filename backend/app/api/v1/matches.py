from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.commute import CommuteRoute
from app.models.connection import Connection
from app.schemas.match import MatchResponse
from app.schemas.user import UserBrief
from app.schemas.commute import CommuteResponse
from app.services.matching_engine import RouteMatchingEngine
from app.api.deps import get_current_user

router = APIRouter(prefix="/matches", tags=["Matching Engine"])

@router.get("/", response_model=List[MatchResponse])
def get_commute_matches(
    commute_id: Optional[int] = Query(None, description="Commute route ID to find matches for"),
    min_score: int = Query(30, ge=1, le=100, description="Minimum overall compatibility score"),
    transport_mode: Optional[str] = Query(None, description="Filter by transport mode"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Core Route-Based Matching Engine Endpoint.
    Matches commuters based on corridor overlap, departure timing, and compatibility.
    """
    if commute_id:
        my_commute = db.query(CommuteRoute).filter(
            CommuteRoute.id == commute_id,
            CommuteRoute.user_id == current_user.id
        ).first()
        if not my_commute:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commute route not found.")
    else:
        my_commute = db.query(CommuteRoute).filter(
            CommuteRoute.user_id == current_user.id,
            CommuteRoute.is_active == True
        ).first()

    if not my_commute:
        return []

    query = db.query(CommuteRoute).join(User).filter(
        CommuteRoute.user_id != current_user.id,
        CommuteRoute.is_active == True,
        User.is_active == True
    )

    if transport_mode and transport_mode != "any":
        query = query.filter(CommuteRoute.transport_mode.in_([transport_mode, "any"]))

    candidate_routes = query.all()

    existing_connections = db.query(Connection).filter(
        (Connection.requester_id == current_user.id) | (Connection.receiver_id == current_user.id)
    ).all()

    conn_map = {}
    for c in existing_connections:
        partner_id = c.receiver_id if c.requester_id == current_user.id else c.requester_id
        conn_map[partner_id] = (c.status, c.id)

    matches: List[MatchResponse] = []

    for other_route in candidate_routes:
        other_user = other_route.user
        match_result = RouteMatchingEngine.evaluate_match(
            user_a=current_user,
            route_a=my_commute,
            user_b=other_user,
            route_b=other_route
        )

        if match_result and match_result.overall_score >= min_score:
            conn_status, conn_id = conn_map.get(other_user.id, (None, None))
            
            matches.append(MatchResponse(
                user=UserBrief.from_orm(other_user),
                buddy_route=CommuteResponse.from_orm(other_route),
                overall_score=match_result.overall_score,
                route_overlap_percentage=round(match_result.route_overlap_pct, 1),
                time_difference_minutes=match_result.time_difference_mins,
                shared_distance_km=round(match_result.shared_distance_km, 1),
                shared_corridor_geometry=match_result.shared_corridor_geometry,
                pickup_point=match_result.pickup_point,
                dropoff_point=match_result.dropoff_point,
                shared_interests=match_result.shared_interests,
                compatibility_reasons=match_result.compatibility_reasons,
                connection_status=conn_status,
                connection_id=conn_id
            ))

    matches.sort(key=lambda m: m.overall_score, reverse=True)
    return matches

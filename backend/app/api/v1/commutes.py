from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.commute import CommuteRoute
from app.schemas.commute import CommuteCreate, CommuteUpdate, CommuteResponse
from app.services.routing import get_routing_service, RouteResult
from app.api.deps import get_current_user
from pydantic import BaseModel

class RoutePreviewRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    dest_lat: float
    dest_lng: float

router = APIRouter(prefix="/commutes", tags=["Commute Routes"])

@router.post("/preview-route", response_model=RouteResult)
async def preview_route(payload: RoutePreviewRequest):
    """Calculates route trajectory and road corridor without creating database record."""
    router_service = get_routing_service()
    return await router_service.get_route(
        payload.origin_lat,
        payload.origin_lng,
        payload.dest_lat,
        payload.dest_lng
    )

@router.post("/", response_model=CommuteResponse, status_code=status.HTTP_201_CREATED)
async def create_commute(
    commute_in: CommuteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    router_service = get_routing_service()
    route_calc = await router_service.get_route(
        commute_in.origin_lat,
        commute_in.origin_lng,
        commute_in.destination_lat,
        commute_in.destination_lng
    )

    commute = CommuteRoute(
        user_id=current_user.id,
        title=commute_in.title,
        commute_type=commute_in.commute_type,
        origin_name=commute_in.origin_name,
        origin_lat=commute_in.origin_lat,
        origin_lng=commute_in.origin_lng,
        destination_name=commute_in.destination_name,
        destination_lat=commute_in.destination_lat,
        destination_lng=commute_in.destination_lng,
        departure_time=commute_in.departure_time,
        time_tolerance_minutes=commute_in.time_tolerance_minutes,
        days_of_week=commute_in.days_of_week,
        transport_mode=commute_in.transport_mode,
        carpool_role=commute_in.carpool_role,
        route_geometry=route_calc.geometry,
        distance_km=route_calc.distance_km,
        estimated_duration_mins=route_calc.duration_mins,
        is_active=True
    )
    db.add(commute)
    db.commit()
    db.refresh(commute)
    return commute

@router.get("/", response_model=List[CommuteResponse])
def get_my_commutes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(CommuteRoute).filter(CommuteRoute.user_id == current_user.id).all()

@router.get("/{commute_id}", response_model=CommuteResponse)
def get_commute(
    commute_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    commute = db.query(CommuteRoute).filter(
        CommuteRoute.id == commute_id,
        CommuteRoute.user_id == current_user.id
    ).first()
    if not commute:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commute not found.")
    return commute

@router.put("/{commute_id}", response_model=CommuteResponse)
async def update_commute(
    commute_id: int,
    commute_in: CommuteUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    commute = db.query(CommuteRoute).filter(
        CommuteRoute.id == commute_id,
        CommuteRoute.user_id == current_user.id
    ).first()
    if not commute:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commute not found.")

    update_data = commute_in.dict(exclude_unset=True)
    coords_changed = any(k in update_data for k in ["origin_lat", "origin_lng", "destination_lat", "destination_lng"])

    for field, value in update_data.items():
        setattr(commute, field, value)

    if coords_changed:
        router_service = get_routing_service()
        route_calc = await router_service.get_route(
            commute.origin_lat,
            commute.origin_lng,
            commute.destination_lat,
            commute.destination_lng
        )
        commute.route_geometry = route_calc.geometry
        commute.distance_km = route_calc.distance_km
        commute.estimated_duration_mins = route_calc.duration_mins

    db.commit()
    db.refresh(commute)
    return commute

@router.delete("/{commute_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_commute(
    commute_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    commute = db.query(CommuteRoute).filter(
        CommuteRoute.id == commute_id,
        CommuteRoute.user_id == current_user.id
    ).first()
    if not commute:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Commute not found.")
    db.delete(commute)
    db.commit()
    return None

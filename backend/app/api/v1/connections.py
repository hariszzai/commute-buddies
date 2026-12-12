from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.connection import Connection
from app.schemas.connection import ConnectionCreate, ConnectionUpdate, ConnectionResponse
from app.schemas.user import UserBrief
from app.api.deps import get_current_user

router = APIRouter(prefix="/connections", tags=["Connections"])

@router.post("/", response_model=ConnectionResponse, status_code=status.HTTP_201_CREATED)
def send_connection_request(
    payload: ConnectionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if payload.receiver_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot connect with yourself."
        )

    target_user = db.query(User).filter(User.id == payload.receiver_id).first()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target commuter not found.")

    existing = db.query(Connection).filter(
        ((Connection.requester_id == current_user.id) & (Connection.receiver_id == payload.receiver_id)) |
        ((Connection.requester_id == payload.receiver_id) & (Connection.receiver_id == current_user.id))
    ).first()

    if existing:
        if existing.status == "accepted":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already connected.")
        elif existing.status == "pending":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Connection request already pending.")
        else:
            existing.status = "pending"
            existing.requester_id = current_user.id
            existing.receiver_id = payload.receiver_id
            existing.intro_note = payload.intro_note
            existing.overlap_percentage = payload.overlap_percentage
            existing.match_score = payload.match_score
            db.commit()
            db.refresh(existing)
            res = ConnectionResponse.from_orm(existing)
            res.other_user = UserBrief.from_orm(target_user)
            return res

    conn = Connection(
        requester_id=current_user.id,
        receiver_id=payload.receiver_id,
        status="pending",
        intro_note=payload.intro_note,
        overlap_percentage=payload.overlap_percentage,
        match_score=payload.match_score
    )
    db.add(conn)
    db.commit()
    db.refresh(conn)
    
    res = ConnectionResponse.from_orm(conn)
    res.other_user = UserBrief.from_orm(target_user)
    return res

@router.get("/", response_model=List[ConnectionResponse])
def get_connections(
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Connection).filter(
        (Connection.requester_id == current_user.id) | (Connection.receiver_id == current_user.id)
    )

    if status_filter:
        query = query.filter(Connection.status == status_filter)

    results = query.order_by(Connection.updated_at.desc()).all()
    out = []
    for c in results:
        resp = ConnectionResponse.from_orm(c)
        other_user = c.receiver if c.requester_id == current_user.id else c.requester
        resp.other_user = UserBrief.from_orm(other_user)
        out.append(resp)
    return out

@router.put("/{connection_id}", response_model=ConnectionResponse)
def update_connection_status(
    connection_id: int,
    payload: ConnectionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Connection not found.")

    if current_user.id not in [conn.requester_id, conn.receiver_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized.")

    if payload.status not in ["accepted", "rejected", "cancelled"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status.")

    if payload.status in ["accepted", "rejected"] and conn.receiver_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the receiver can accept or reject.")

    conn.status = payload.status
    db.commit()
    db.refresh(conn)

    resp = ConnectionResponse.from_orm(conn)
    other_user = conn.receiver if conn.requester_id == current_user.id else conn.requester
    resp.other_user = UserBrief.from_orm(other_user)
    return resp

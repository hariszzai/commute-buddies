from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.connection import Connection
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/messages", tags=["Messaging"])

@router.get("/{connection_id}", response_model=List[MessageResponse])
def get_messages(
    connection_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Connection not found.")

    if current_user.id not in [conn.requester_id, conn.receiver_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized.")

    if conn.status != "accepted":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Chat is only active for accepted connections.")

    # Mark incoming messages as read
    db.query(Message).filter(
        Message.connection_id == connection_id,
        Message.receiver_id == current_user.id,
        Message.is_read == False
    ).update({"is_read": True})
    db.commit()

    return db.query(Message).filter(
        Message.connection_id == connection_id
    ).order_by(Message.created_at.asc()).all()

@router.post("/{connection_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def send_message(
    connection_id: int,
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Connection not found.")

    if current_user.id not in [conn.requester_id, conn.receiver_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized.")

    if conn.status != "accepted":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Chat is only active for accepted connections.")

    receiver_id = conn.receiver_id if conn.requester_id == current_user.id else conn.requester_id

    msg = Message(
        connection_id=connection_id,
        sender_id=current_user.id,
        receiver_id=receiver_id,
        content=payload.content.strip()
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

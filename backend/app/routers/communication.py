from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models.vendor import Vendor

router = APIRouter(
    prefix="/communications",
    tags=["Communication & Notifications"]
)

 
class MessageCreate(BaseModel):
    vendor_id: int
    subject: str
    message: str


messages_db = []

@router.post("/", response_model=dict)
def send_communication(msg: MessageCreate, db: Session = Depends(get_db)):
    vendor = db.query(Vendor).filter(Vendor.id == msg.vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    new_msg = {
        "id": len(messages_db) + 1,
        "vendor_id": msg.vendor_id,
        "vendor_name": vendor.name,
        "subject": msg.subject,
        "message": msg.message,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    messages_db.append(new_msg)
    return {"message": "Notification/Message sent successfully", "data": new_msg}

@router.get("/", response_model=List[dict])
def get_communications():
    return messages_db
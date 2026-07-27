from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.procurement import ProcurementStatus

class ProcurementBase(BaseModel):
    item_name: str
    quantity: int
    budget: float
    description: Optional[str] = None
    vendor_id: Optional[int] = None

class ProcurementCreate(ProcurementBase):
    pass

class ProcurementUpdate(BaseModel):
    item_name: Optional[str] = None
    quantity: Optional[int] = None
    budget: Optional[float] = None
    status: Optional[ProcurementStatus] = None
    description: Optional[str] = None
    vendor_id: Optional[int] = None

class ProcurementResponse(ProcurementBase):
    id: int
    status: ProcurementStatus
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
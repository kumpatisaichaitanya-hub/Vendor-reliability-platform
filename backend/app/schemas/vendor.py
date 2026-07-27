from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from app.models.vendor import VendorCategory, VendorStatus

# Base properties
class VendorBase(BaseModel):
    name: str
    contact_person: str
    email: EmailStr
    phone: str
    category: VendorCategory
    address: Optional[str] = None

# Properties to receive on vendor creation
class VendorCreate(VendorBase):
    pass

# Properties to receive on vendor update
# Properties to receive on vendor update
class VendorUpdate(BaseModel):
    name: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[EmailStr] = None  
    phone: Optional[str] = None
    category: Optional[VendorCategory] = None
    status: Optional[VendorStatus] = None
    address: Optional[str] = None

# Properties to return to client
class VendorResponse(VendorBase):
    id: int
    status: VendorStatus
    created_at: datetime

    class Config:
        from_attributes = True
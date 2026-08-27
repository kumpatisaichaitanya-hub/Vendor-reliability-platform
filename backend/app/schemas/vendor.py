from pydantic import BaseModel

class VendorBase(BaseModel):
    name: str
    email: str
    phone: str
    service_type: str

class VendorCreate(VendorBase):
    pass

class VendorResponse(VendorBase):
    id: int
    status: str

    class Config:
        from_attributes = True
from pydantic import BaseModel
from typing import Optional
from datetime import date
from app.models.contracts import ContractStatus

class ContractBase(BaseModel):
    vendor_id: int
    contract_title: str
    start_date: date
    end_date: date
    terms_conditions: Optional[str] = None
    document_url: Optional[str] = None

class ContractCreate(ContractBase):
    pass

class ContractUpdate(BaseModel):
    contract_title: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: Optional[ContractStatus] = None
    terms_conditions: Optional[str] = None
    document_url: Optional[str] = None

class ContractResponse(ContractBase):
    id: int
    status: ContractStatus

    class Config:
        from_attributes = True
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ReliabilityBase(BaseModel):
    vendor_id: int
    # ge = greater than or equal to, le = less than or equal to
    delivery_score: float = Field(..., ge=0, le=100, description="Score out of 100")
    quality_score: float = Field(..., ge=0, le=100, description="Score out of 100")
    communication_score: float = Field(..., ge=0, le=100, description="Score out of 100")
    comments: Optional[str] = None

class ReliabilityCreate(ReliabilityBase):
    pass

class ReliabilityResponse(ReliabilityBase):
    id: int
    overall_score: float
    evaluation_date: datetime

    class Config:
        from_attributes = True
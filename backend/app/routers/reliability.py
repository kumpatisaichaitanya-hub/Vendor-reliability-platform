from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.reliability import VendorReliability
from app.models.vendor import Vendor
from app.schemas.reliability import ReliabilityCreate, ReliabilityResponse

router = APIRouter(prefix="/reliability", tags=["Vendor Reliability Scoring"])

# 1. Add Vendor Performance Score
@router.post("/", response_model=ReliabilityResponse, status_code=status.HTTP_201_CREATED)
def add_reliability_score(score_data: ReliabilityCreate, db: Session = Depends(get_db)):
    # Vendor asalu unnado ledo check chestham
    vendor = db.query(Vendor).filter(Vendor.id == score_data.vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found in database")

    # The Algorithm: Weighted Average Calculation
    # Quality=40%, Delivery=40%, Communication=20%
    overall = (
        (score_data.quality_score * 0.40) + 
        (score_data.delivery_score * 0.40) + 
        (score_data.communication_score * 0.20)
    )

    # Database lo save cheyadam
    new_score = VendorReliability(
        **score_data.model_dump(),
        overall_score=round(overall, 2) # Decimals ni 2 digits ki round chestham
    )
    db.add(new_score)
    db.commit()
    db.refresh(new_score)
    return new_score

# 2. Get All Scores of a Specific Vendor
@router.get("/vendor/{vendor_id}", response_model=List[ReliabilityResponse])
def get_vendor_scores(vendor_id: int, db: Session = Depends(get_db)):
    scores = db.query(VendorReliability).filter(VendorReliability.vendor_id == vendor_id).all()
    if not scores:
        raise HTTPException(status_code=404, detail="No scores found for this vendor")
    return scores
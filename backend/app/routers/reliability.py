from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.vendor import Vendor
from app.models.procurement import Procurement

router = APIRouter(prefix="/reliability", tags=["Reliability & Analytics"])

# Reliability Score Calculation Logic based on Procurement orders
@router.get("/", response_model=List[dict])
def get_vendor_reliability(db: Session = Depends(get_db)):
    vendors = db.query(Vendor).all()
    reliability_report = []

    for vendor in vendors:
        # Fetch all procurement orders for this vendor
        orders = db.query(Procurement).filter(Procurement.vendor_id == vendor.id).all()
        
        total_orders = len(orders)
        if total_orders == 0:
            score = 100.0  # Default high score if no orders yet
            status = "Excellent"
        else:
            delivered_orders = sum(1 for o in orders if o.status == "Delivered")
            cancelled_orders = sum(1 for o in orders if o.status == "Cancelled")
            
            # Simple formula: (Delivered - Cancelled) / Total * 100, clamped between 0 and 100
            score = max(0.0, min(100.0, ((delivered_orders - (cancelled_orders * 1.5)) / total_orders) * 100))
            
            if score >= 80:
                status = "Highly Reliable"
            elif score >= 50:
                status = "Moderate"
            else:
                status = "At Risk"

        reliability_report.append({
            "vendor_id": vendor.id,
            "vendor_name": vendor.name,
            "total_orders": total_orders,
            "reliability_score": round(score, 2),
            "performance_status": status
        })

    return reliability_report
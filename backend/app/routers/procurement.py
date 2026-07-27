from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.procurement import Procurement
from app.schemas.procurement import ProcurementCreate, ProcurementUpdate, ProcurementResponse

router = APIRouter(prefix="/procurement", tags=["Procurement Management"])

# 1. Create a new Procurement Request
@router.post("/", response_model=ProcurementResponse, status_code=status.HTTP_201_CREATED)
def create_procurement(procurement: ProcurementCreate, db: Session = Depends(get_db)):
    new_procurement = Procurement(**procurement.model_dump())
    db.add(new_procurement)
    db.commit()
    db.refresh(new_procurement)
    return new_procurement

# 2. Get All Procurement Requests
@router.get("/", response_model=List[ProcurementResponse])
def get_all_procurements(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    procurements = db.query(Procurement).offset(skip).limit(limit).all()
    return procurements

# 3. Get Single Procurement Details
@router.get("/{procurement_id}", response_model=ProcurementResponse)
def get_procurement(procurement_id: int, db: Session = Depends(get_db)):
    procurement = db.query(Procurement).filter(Procurement.id == procurement_id).first()
    if not procurement:
        raise HTTPException(status_code=404, detail="Procurement Request not found")
    return procurement

# 4. Update Procurement (Assign Vendor or Update Status)
@router.put("/{procurement_id}", response_model=ProcurementResponse)
def update_procurement(procurement_id: int, proc_data: ProcurementUpdate, db: Session = Depends(get_db)):
    procurement = db.query(Procurement).filter(Procurement.id == procurement_id).first()
    if not procurement:
        raise HTTPException(status_code=404, detail="Procurement Request not found")
    
    update_data = proc_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(procurement, key, value)
    
    db.commit()
    db.refresh(procurement)
    return procurement

# 5. Delete Procurement Request
@router.delete("/{procurement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_procurement(procurement_id: int, db: Session = Depends(get_db)):
    procurement = db.query(Procurement).filter(Procurement.id == procurement_id).first()
    if not procurement:
        raise HTTPException(status_code=404, detail="Procurement Request not found")
    
    db.delete(procurement)
    db.commit()
    return None
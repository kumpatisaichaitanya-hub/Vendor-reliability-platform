from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.contracts import Contract
from app.models.vendor import Vendor
from app.schemas.contracts import ContractCreate, ContractUpdate, ContractResponse

router = APIRouter(prefix="/contracts", tags=["Contracts Management"])

# 1. Create a new Contract
@router.post("/", response_model=ContractResponse, status_code=status.HTTP_201_CREATED)
def create_contract(contract: ContractCreate, db: Session = Depends(get_db)):
    # Check if the vendor exists before creating a contract
    vendor = db.query(Vendor).filter(Vendor.id == contract.vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found in database")
        
    new_contract = Contract(**contract.model_dump())
    db.add(new_contract)
    db.commit()
    db.refresh(new_contract)
    return new_contract

# 2. Get All Contracts
@router.get("/", response_model=List[ContractResponse])
def get_all_contracts(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    contracts = db.query(Contract).offset(skip).limit(limit).all()
    return contracts

# 3. Update Contract (e.g., Change status to 'Expired' or 'Renewed')
@router.put("/{contract_id}", response_model=ContractResponse)
def update_contract(contract_id: int, contract_data: ContractUpdate, db: Session = Depends(get_db)):
    contract = db.query(Contract).filter(Contract.id == contract_id).first()
    if not contract:
        raise HTTPException(status_code=404, detail="Contract not found")
    
    update_data = contract_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(contract, key, value)
    
    db.commit()
    db.refresh(contract)
    return contract
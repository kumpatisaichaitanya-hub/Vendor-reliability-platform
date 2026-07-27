from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base

# Procurement Status Categories
class ProcurementStatus(str, enum.Enum):
    PENDING = "Pending"
    APPROVED = "Approved"
    ORDERED = "Ordered"
    DELIVERED = "Delivered"
    COMPLETED = "Completed"
    CANCELLED = "Cancelled"

class Procurement(Base):
    __tablename__ = "procurements"

    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String, index=True, nullable=False)
    quantity = Column(Integer, nullable=False)
    budget = Column(Float, nullable=False)
    status = Column(Enum(ProcurementStatus), default=ProcurementStatus.PENDING)
    description = Column(Text)
    
    # Link to Vendor (Nullable because request can be made before assigning vendor)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationship to fetch Vendor details easily
    vendor = relationship("Vendor")
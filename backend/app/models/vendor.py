from sqlalchemy import Column, Integer, String, DateTime, Enum, Text
from sqlalchemy.sql import func
import enum
from app.database import Base

# Vendor Categories (From your requirements)
class VendorCategory(str, enum.Enum):
    RAW_MATERIAL = "Raw Material Suppliers"
    EQUIPMENT = "Equipment Vendors"
    IT = "IT Vendors"
    SERVICE = "Service Providers"
    LOGISTICS = "Logistics Partners"
    MAINTENANCE = "Maintenance Vendors"

# Vendor Approval Workflow Status
class VendorStatus(str, enum.Enum):
    PENDING = "Pending"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    INACTIVE = "Inactive"

class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    contact_person = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, nullable=False)
    category = Column(Enum(VendorCategory), nullable=False)
    status = Column(Enum(VendorStatus), default=VendorStatus.PENDING)
    address = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
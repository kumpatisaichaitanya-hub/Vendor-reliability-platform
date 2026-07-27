from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class VendorReliability(Base):
    __tablename__ = "vendor_reliability"

    id = Column(Integer, primary_key=True, index=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=False)
    
    # Scores out of 100
    delivery_score = Column(Float, nullable=False)
    quality_score = Column(Float, nullable=False)
    communication_score = Column(Float, nullable=False)
    
    # Calculated Score
    overall_score = Column(Float, nullable=False)
    
    comments = Column(Text)
    evaluation_date = Column(DateTime(timezone=True), server_default=func.now())

    # Link back to Vendor
    vendor = relationship("Vendor")
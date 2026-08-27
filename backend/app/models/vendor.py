from sqlalchemy import Column, Integer, String
# Ensure this import matches your database file location
from app.database import Base 

class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    service_type = Column(String)
    status = Column(String, default="Pending")
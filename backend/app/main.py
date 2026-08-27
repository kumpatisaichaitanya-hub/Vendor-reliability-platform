from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base

# Import models and routers
from app.models import user, vendor, procurement, reliability, contracts
from app.routers import auth, vendors, procurement as procurement_router, reliability as reliability_router, contracts as contracts_router
from app.routers import communication 


app = FastAPI(title="Vendor Reliability Platform API")

# Create database tables
Base.metadata.create_all(bind=engine)

# CORS Middleware Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)

# Register Routers
app.include_router(auth.router)
app.include_router(vendors.router)
app.include_router(procurement_router.router)
app.include_router(reliability_router.router)
app.include_router(contracts_router.router)
app.include_router(communication.router)

@app.get("/")
def read_root():
    return {"message": "Vendor Reliability Platform API is Running Successfully!"}
from fastapi import FastAPI
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base

# 1. Models & Routers Import (Contracts added)
from app.models import user, vendor, procurement, reliability, contracts
from app.routers import auth, vendors, procurement as procurement_router, reliability as reliability_router, contracts as contracts_router

# Create tables
Base.metadata.create_all(bind=engine)

# Disable default docs
app = FastAPI(title="Vendor Reliability Platform API", docs_url=None)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Register Routers (Contracts added)
app.include_router(auth.router)
app.include_router(vendors.router)
app.include_router(procurement_router.router)
app.include_router(reliability_router.router)
app.include_router(contracts_router.router)

# Custom Swagger UI Bypass
# Custom Swagger UI Bypass
@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    return get_swagger_ui_html(
        openapi_url=app.openapi_url,
        title=app.title + " - Swagger UI",
        oauth2_redirect_url=app.swagger_ui_oauth2_redirect_url,
        swagger_js_url="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-bundle.js",
        swagger_css_url="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css",
    )

@app.get("/")
def read_root():
    return {"message": "Vendor Reliability Platform API is Running Successfully!"}
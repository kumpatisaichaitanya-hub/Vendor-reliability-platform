import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Vendor Reliability Platform"
    
    # Database Settings (PostgreSQL default)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:chaitu1712@localhost:5432/vendor_platform")
    
    # JWT Security Settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "SUPER_SECRET_KEY_VRP_2026_CHANGE_THIS")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    class Config:
        env_file = ".env"

# Ee last line compulsory undali!
settings = Settings()
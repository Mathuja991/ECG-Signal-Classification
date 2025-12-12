from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Hospital ECG Classification System"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Database
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/ecg_hospital"
    
    # Model
    MODEL_PATH: str = "./models/ecg_cnn_lstm.h5"
    # MODEL_INPUT_SHAPE is defined separately below (can't parse tuples from env vars)
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # SSO Configuration
    SSO_ENABLED: bool = True
    SSO_PROVIDER: str = "oauth2"  # oauth2, saml, azure, okta
    SSO_CLIENT_ID: str = ""
    SSO_CLIENT_SECRET: str = ""
    SSO_AUTHORIZATION_URL: str = ""
    SSO_TOKEN_URL: str = ""
    SSO_USERINFO_URL: str = ""
    SSO_REDIRECT_URI: str = "http://localhost:8000/auth/callback"
    
    # CORS (comma-separated string in .env, converted to list)
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001"
    
    @property
    def cors_origins_list(self) -> list[str]:
        """Convert CORS_ORIGINS string to list"""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    # File Upload
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024  # 10MB
    UPLOAD_DIR: str = "./uploads"
    
    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()


# Model input shape (can't be in Settings because tuples can't be parsed from env vars)
MODEL_INPUT_SHAPE: tuple = (1000, 12)  # Adjust based on your model

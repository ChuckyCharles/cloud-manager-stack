import secrets
from pydantic_settings import BaseSettings
from pydantic import Field, validator
from typing import Optional
import os

class Settings(BaseSettings):
    # API Settings
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Cloud Computing Management Platform"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "Multi-cloud management platform API"
    
    # Security
    SECRET_KEY: str = Field(
        default_factory=lambda: secrets.token_urlsafe(32),
        description="Secret key for JWT token generation"
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # CORS
    ALLOWED_HOSTS: str = Field(default="localhost,127.0.0.1")
    CORS_ORIGINS: str = Field(default="http://localhost:3000,http://127.0.0.1:3000")
    
    # Database
    DATABASE_URL: Optional[str] = Field(default=None, env="DATABASE_URL")
    
    # PostgreSQL (for production)
    POSTGRES_SERVER: str = Field(default="localhost", env="POSTGRES_SERVER")
    POSTGRES_USER: str = Field(default="postgres", env="POSTGRES_USER")
    POSTGRES_PASSWORD: Optional[str] = Field(default=None, env="POSTGRES_PASSWORD")
    POSTGRES_DB: str = Field(default="ccmp", env="POSTGRES_DB")
    POSTGRES_PORT: int = Field(default=5432, env="POSTGRES_PORT")
    SQLALCHEMY_DATABASE_URI: Optional[str] = None
    
    # Redis Cache
    REDIS_HOST: str = Field(default="localhost", env="REDIS_HOST")
    REDIS_PORT: int = Field(default=6379, env="REDIS_PORT")
    REDIS_PASSWORD: Optional[str] = Field(default=None, env="REDIS_PASSWORD")
    
    # AWS Settings
    AWS_ACCESS_KEY_ID: Optional[str] = Field(default=None, env="AWS_ACCESS_KEY_ID")
    AWS_SECRET_ACCESS_KEY: Optional[str] = Field(default=None, env="AWS_SECRET_ACCESS_KEY")
    AWS_REGION: str = Field(default="us-east-1", env="AWS_REGION")
    
    # Azure Settings
    AZURE_CLIENT_ID: Optional[str] = Field(default=None, env="AZURE_CLIENT_ID")
    AZURE_CLIENT_SECRET: Optional[str] = Field(default=None, env="AZURE_CLIENT_SECRET")
    AZURE_TENANT_ID: Optional[str] = Field(default=None, env="AZURE_TENANT_ID")
    AZURE_SUBSCRIPTION_ID: Optional[str] = Field(default=None, env="AZURE_SUBSCRIPTION_ID")
    
    # GCP Settings
    GCP_PROJECT_ID: Optional[str] = Field(default=None, env="GCP_PROJECT_ID")
    GCP_CREDENTIALS_PATH: Optional[str] = Field(default=None, env="GCP_CREDENTIALS_PATH")

    # GCP Billing Export (BigQuery)
    # Cost data is not available directly from Cloud Billing API; use a BigQuery billing export instead.
    GCP_BILLING_EXPORT_PROJECT: Optional[str] = Field(default=None, env="GCP_BILLING_EXPORT_PROJECT")
    GCP_BILLING_EXPORT_DATASET: Optional[str] = Field(default=None, env="GCP_BILLING_EXPORT_DATASET")
    GCP_BILLING_EXPORT_TABLE: Optional[str] = Field(default=None, env="GCP_BILLING_EXPORT_TABLE")
    
    # Environment
    ENVIRONMENT: str = Field(default="development", env="ENVIRONMENT")
    DEBUG: bool = Field(default=True, env="DEBUG")
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = Field(default=60, env="RATE_LIMIT_PER_MINUTE")

    # Email Settings
    SMTP_SERVER: str = Field(default="smtp.gmail.com", env="SMTP_SERVER")
    SMTP_PORT: int = Field(default=587, env="SMTP_PORT")
    SMTP_USERNAME: Optional[str] = Field(default=None, env="SMTP_USERNAME")
    SMTP_PASSWORD: Optional[str] = Field(default=None, env="SMTP_PASSWORD")
    EMAIL_FROM: str = Field(default="noreply@cloudmanager.com", env="EMAIL_FROM")
    EMAIL_FROM_NAME: str = Field(default="Cloud Manager", env="EMAIL_FROM_NAME")

    # AI Service Settings
    ANTHROPIC_API_KEY: Optional[str] = Field(default=None, env="ANTHROPIC_API_KEY")
    AI_PROVIDER: str = Field(default="claude", env="AI_PROVIDER")  # claude, openai, or hybrid
    AI_MODEL: str = Field(default="claude-3-haiku-20240307", env="AI_MODEL")
    AI_TEMPERATURE: float = Field(default=0.7, env="AI_TEMPERATURE")
    AI_MAX_TOKENS: int = Field(default=1000, env="AI_MAX_TOKENS")

    # Redis for AI caching
    REDIS_CACHE_TTL: int = Field(default=3600, env="REDIS_CACHE_TTL")  # 1 hour

    @validator("SECRET_KEY", pre=True)
    def validate_secret_key(cls, v):
        if v == "your-secret-key-here" or len(v) < 32:
            if os.getenv("ENVIRONMENT") == "production":
                raise ValueError("SECRET_KEY must be set to a secure value in production")
            return secrets.token_urlsafe(32)
        return v
    
    
    @property
    def cors_origins_list(self):
        return [i.strip() for i in (self.CORS_ORIGINS or "").split(",") if i.strip()]

    @property
    def allowed_hosts_list(self):
        return [i.strip() for i in (self.ALLOWED_HOSTS or "").split(",") if i.strip()]
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        env_file_encoding = "utf-8"
        extra = "allow"

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Build database URI if not provided
        if not self.SQLALCHEMY_DATABASE_URI:
            if self.DATABASE_URL:
                self.SQLALCHEMY_DATABASE_URI = self.DATABASE_URL
            elif self.POSTGRES_PASSWORD:
                self.SQLALCHEMY_DATABASE_URI = (
                    f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
                    f"@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
                )
            else:
                # Default to SQLite for development
                self.SQLALCHEMY_DATABASE_URI = "sqlite:///./ccmp.db"

settings = Settings()

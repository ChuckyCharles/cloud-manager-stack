from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from app.core.config import settings
from app.api.v1.api import api_router
from app.middleware.audit import AuditLogMiddleware
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.DESCRIPTION,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json" if settings.DEBUG else None,
    docs_url=f"{settings.API_V1_STR}/docs" if settings.DEBUG else None,
    redoc_url=f"{settings.API_V1_STR}/redoc" if settings.DEBUG else None
)

# Security middleware
if settings.ENVIRONMENT == "production":
    # Ensure the list includes the Render domain
    hosts = settings.allowed_hosts_list
    if ".onrender.com" not in str(hosts):
        hosts.append("*.onrender.com")
     #  Allow Vercel
    if "*.vercel.app" not in hosts:
        hosts.append("*.vercel.app")
    
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=hosts
    )

# CORS middleware with permissive settings for local development
# Always allow all origins here to avoid blocking frontend at localhost:*.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # must be False when allow_origins includes "*"
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Range", "X-Content-Range"]
)

# Audit logging (captures authenticated API activity)
app.add_middleware(AuditLogMiddleware)

# Include API router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API",
        "version": settings.VERSION,
        "docs_url": f"{settings.API_V1_STR}/docs" if settings.DEBUG else None,
        "status": "running"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "environment": settings.ENVIRONMENT,
        "version": settings.VERSION
    }

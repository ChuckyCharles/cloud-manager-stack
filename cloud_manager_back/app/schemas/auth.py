from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# Token schemas
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class TokenRefresh(BaseModel):
    refresh_token: str


class TokenData(BaseModel):
    user_id: Optional[int] = None
    username: Optional[str] = None


# User registration/login schemas
class UserRegister(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    full_name: str = Field(..., min_length=2, max_length=100)
    password: str = Field(..., min_length=8, max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    job_title: Optional[str] = Field(None, max_length=100)


class UserLogin(BaseModel):
    username_or_email: str
    password: str
    verification_code: Optional[str] = None


# 2FA login verification (second step)
class LoginVerifyRequest(BaseModel):
    username_or_email: str
    verification_code: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    is_active: bool
    is_superuser: bool
    role_name: Optional[str] = None
    company: Optional[str] = None
    job_title: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime
    last_login: Optional[datetime] = None
    is_verified: bool

    class Config:
        from_attributes = True


class TokenWithUser(Token):
    # Optional to keep backwards compatibility for clients expecting only tokens.
    user: Optional[UserResponse] = None


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    job_title: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordReset(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=100)


class VerifyEmailRequest(BaseModel):
    email: EmailStr
    code: str


class SendVerificationCodeRequest(BaseModel):
    email: EmailStr


# Cloud credentials schemas
class CloudCredentialCreate(BaseModel):
    provider: str = Field(..., pattern="^(aws|azure|gcp)$")
    name: str = Field(..., min_length=1, max_length=100)
    
    # AWS
    access_key_id: Optional[str] = None
    secret_access_key: Optional[str] = None
    region: Optional[str] = None
    
    # Azure
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    tenant_id: Optional[str] = None
    subscription_id: Optional[str] = None
    
    # GCP
    project_id: Optional[str] = None
    service_account_key: Optional[str] = None


class CloudCredentialResponse(BaseModel):
    id: int
    provider: str
    name: str
    region: Optional[str] = None
    project_id: Optional[str] = None  # GCP
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Audit log schema
class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int]
    action: str
    resource_type: Optional[str]
    resource_id: Optional[str]
    timestamp: datetime
    success: bool
    ip_address: Optional[str]

    class Config:
        from_attributes = True

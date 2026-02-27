from sqlalchemy import Boolean, Column, Integer, String, DateTime, Text, ForeignKey, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    description = Column(String, nullable=True)

    users = relationship("User", back_populates="role")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=True, index=True)
    role = relationship("Role", back_populates="users")
    
    # Profile information
    company = Column(String, nullable=True)
    job_title = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    
    # Email verification
    is_verified = Column(Boolean, default=False)
    verification_token = Column(String, nullable=True)
    
    # Password reset
    reset_token = Column(String, nullable=True)
    reset_token_expires = Column(DateTime(timezone=True), nullable=True)

    @property
    def role_name(self) -> str | None:
        return self.role.name if self.role else None


class VerificationCode(Base):
    __tablename__ = "verification_codes"
    # Composite index for fast verification code lookups
    __table_args__ = (
        Index('ix_verification_codes_lookup', 'user_id', 'code_type', 'is_used', 'expires_at'),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    code = Column(String(6), nullable=False)
    code_type = Column(String, nullable=False)  # "email_verification", "login"
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_used = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)  # Nullable for system actions
    action = Column(String, nullable=False)  # e.g., "LOGIN", "CREATE_EC2", "DELETE_S3"
    resource_type = Column(String, nullable=True)  # e.g., "EC2", "S3", "USER"
    resource_id = Column(String, nullable=True)
    details = Column(Text, nullable=True)  # JSON string with additional details
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    success = Column(Boolean, default=True)
    error_message = Column(Text, nullable=True)


class CloudCredential(Base):
    __tablename__ = "cloud_credentials"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)
    provider = Column(String, nullable=False)  # "aws", "azure", "gcp"
    name = Column(String, nullable=False)  # User-friendly name
    
    # Encrypted credentials (we'll implement encryption later)
    access_key_id = Column(String, nullable=True)  # AWS
    secret_access_key = Column(String, nullable=True)  # AWS
    region = Column(String, nullable=True)
    
    # Azure
    client_id = Column(String, nullable=True)
    client_secret = Column(String, nullable=True)
    tenant_id = Column(String, nullable=True)
    subscription_id = Column(String, nullable=True)
    
    # GCP
    project_id = Column(String, nullable=True)
    service_account_key = Column(Text, nullable=True)  # JSON key
    
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

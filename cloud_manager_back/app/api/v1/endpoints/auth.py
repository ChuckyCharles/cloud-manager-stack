from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Any
from datetime import timedelta, datetime
from jose import jwt, JWTError

from app.core.database import get_db
from app.core.config import settings
from app.core.security import verify_password, get_password_hash, get_current_active_user
from app.core.email_service import email_service, generate_verification_code
from app.core.audit_logger import log_audit_event
from app.models.user import User, VerificationCode, Role
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    LoginVerifyRequest,
    UserResponse,
    Token,
    TokenRefresh,
    TokenData,
    VerifyEmailRequest,
    SendVerificationCodeRequest,
    TokenWithUser,
)

router = APIRouter()


def create_tokens(*, user_id: int, username: str, role_name: str | None) -> Token:
    access_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    refresh_expires = timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES)

    now = datetime.utcnow()
    access_payload = {
        "sub": str(user_id),
        "username": username,
        "role": role_name,
        "type": "access",
        "iat": now,
    }
    access_payload["exp"] = now + access_expires

    refresh_payload = {
        "sub": str(user_id),
        "username": username,
        "role": role_name,
        "type": "refresh",
        "iat": now,
    }
    refresh_payload["exp"] = now + refresh_expires

    access_token = jwt.encode(access_payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    refresh_token = jwt.encode(refresh_payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

    return Token(access_token=access_token, refresh_token=refresh_token, expires_in=int(access_expires.total_seconds()))


@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserRegister, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
) -> Any:
    # Optimize: Check email/username in a single query
    existing_user = db.query(User).filter(
        (User.email == user_in.email) | (User.username == user_in.username)
    ).first()
    
    if existing_user:
        if existing_user.email == user_in.email:
            raise HTTPException(status_code=400, detail="Email already registered")
        else:
            raise HTTPException(status_code=400, detail="Username already taken")

    # Look up default role for new users
    default_role = db.query(Role).filter(Role.name == "cloud_engineer").first()
    if default_role is None:
        # Fallback: create the role if it doesn't exist (defensive in case migration didn't run)
        default_role = Role(
            name="cloud_engineer",
            description="Cloud engineer with infrastructure access but limited security/administration features.",
        )
        db.add(default_role)
        db.flush()

    # Generate verification code before creating user
    code = generate_verification_code()
    expires_at = datetime.utcnow() + timedelta(minutes=10)

    # Create user (not verified yet)
    user = User(
        email=user_in.email,
        username=user_in.username,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        company=user_in.company,
        job_title=user_in.job_title,
        is_active=True,
        is_verified=False,
        role_id=default_role.id,
    )
    db.add(user)
    db.flush()  # Get user.id without committing

    # Create verification code in same transaction
    verification_code = VerificationCode(
        user_id=user.id,
        code=code,
        code_type="email_verification",
        expires_at=expires_at
    )
    db.add(verification_code)
    db.commit()  # Single commit for both user and verification code

    # Send email in background (non-blocking)
    background_tasks.add_task(
        email_service.send_verification_code,
        user.email,
        code,
        user.username
    )

    # Return immediately - email will be sent in background
    return {"message": "Registration successful. Please check your email for verification code."}


@router.post("/verify-email", response_model=dict)
def verify_email(request: VerifyEmailRequest, db: Session = Depends(get_db)) -> Any:
    # Find user by email
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified:
        return {"message": "Email already verified"}

    # Find valid verification code
    verification_code = db.query(VerificationCode).filter(
        VerificationCode.user_id == user.id,
        VerificationCode.code == request.code,
        VerificationCode.code_type == "email_verification",
        VerificationCode.is_used == False,
        VerificationCode.expires_at > datetime.utcnow()
    ).first()

    if not verification_code:
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")

    # Mark user as verified and code as used
    user.is_verified = True
    verification_code.is_used = True
    db.commit()

    return {"message": "Email verified successfully"}


@router.post("/send-verification-code", response_model=dict)
def send_verification_code(
    request: SendVerificationCodeRequest, 
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
) -> Any:
    # Find user by email
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified:
        return {"message": "Email already verified"}

    # Generate new code
    code = generate_verification_code()
    expires_at = datetime.utcnow() + timedelta(minutes=10)

    verification_code = VerificationCode(
        user_id=user.id,
        code=code,
        code_type="email_verification",
        expires_at=expires_at
    )
    db.add(verification_code)
    db.commit()

    # Send email in background (non-blocking)
    background_tasks.add_task(
        email_service.send_verification_code,
        user.email,
        code,
        user.username
    )

    return {"message": "Verification code sent to your email"}


@router.post("/login", response_model=dict)
def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(), 
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
) -> Any:
    """
    First step of login: Validate credentials and send 2FA code to email.
    Non-existent users will be rejected here.
    """
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    username_or_email = form_data.username

    # Allow login via username or email
    user = db.query(User).filter((User.username == username_or_email) | (User.email == username_or_email)).first()
    if not user:
        log_audit_event(
            db,
            user_id=None,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=username_or_email,
            details={"username_or_email": username_or_email, "reason": "user_not_found"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="Incorrect username/email or password",
        )
        raise HTTPException(status_code=400, detail="Incorrect username/email or password")

    if not verify_password(form_data.password, user.hashed_password):
        log_audit_event(
            db,
            user_id=user.id,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=str(user.id),
            details={"username_or_email": username_or_email, "reason": "bad_password"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="Incorrect username/email or password",
        )
        raise HTTPException(status_code=400, detail="Incorrect username/email or password")

    if not user.is_active:
        log_audit_event(
            db,
            user_id=user.id,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=str(user.id),
            details={"username_or_email": username_or_email, "reason": "inactive"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="User account is inactive",
        )
        raise HTTPException(status_code=400, detail="User account is inactive")

    # Check if user is verified (required for login)
    if not user.is_verified:
        log_audit_event(
            db,
            user_id=user.id,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=str(user.id),
            details={"username_or_email": username_or_email, "reason": "email_not_verified"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="Email verification required",
        )
        raise HTTPException(
            status_code=403,
            detail="Email verification required. Please verify your email first."
        )

    # Always require 2FA - Generate and send login code
    code = generate_verification_code()
    expires_at = datetime.utcnow() + timedelta(minutes=10)

    # Invalidate any existing unused login codes and create new one in single operation
    db.query(VerificationCode).filter(
        VerificationCode.user_id == user.id,
        VerificationCode.code_type == "login",
        VerificationCode.is_used == False
    ).update({"is_used": True}, synchronize_session=False)

    verification_code = VerificationCode(
        user_id=user.id,
        code=code,
        code_type="login",
        expires_at=expires_at
    )
    db.add(verification_code)
    db.commit()

    # Send login code email in background (non-blocking)
    background_tasks.add_task(
        email_service.send_login_code,
        user.email,
        code,
        user.username
    )

    log_audit_event(
        db,
        user_id=user.id,
        action="LOGIN_2FA_SENT",
        resource_type="AUTH",
        resource_id=str(user.id),
        details={"username_or_email": username_or_email, "email": user.email},
        ip_address=ip_address,
        user_agent=user_agent,
        success=True,
    )

    # Return immediately - email will be sent in background
    return {
        "message": "Verification code sent to your email",
        "email": user.email  # Return email for frontend to use in verify step
    }


@router.post("/login/verify", response_model=TokenWithUser)
def login_verify(
    request: Request,
    body: LoginVerifyRequest,
    db: Session = Depends(get_db)
) -> Any:
    """
    Second step of login: Verify 2FA code and return tokens.
    User must exist and code must be valid.
    """
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    username_or_email = body.username_or_email

    # Find user by username or email
    user = db.query(User).filter(
        (User.username == username_or_email) | 
        (User.email == username_or_email)
    ).first()
    
    if not user:
        log_audit_event(
            db,
            user_id=None,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=username_or_email,
            details={"username_or_email": username_or_email, "reason": "user_not_found"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="User not found",
        )
        raise HTTPException(status_code=404, detail="User not found")
    
    if not user.is_active:
        log_audit_event(
            db,
            user_id=user.id,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=str(user.id),
            details={"username_or_email": username_or_email, "reason": "inactive"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="User account is inactive",
        )
        raise HTTPException(status_code=400, detail="User account is inactive")

    # Find valid login verification code
    verification_code = db.query(VerificationCode).filter(
        VerificationCode.user_id == user.id,
        VerificationCode.code == body.verification_code,
        VerificationCode.code_type == "login",
        VerificationCode.is_used == False,
        VerificationCode.expires_at > datetime.utcnow()
    ).first()

    if not verification_code:
        log_audit_event(
            db,
            user_id=user.id,
            action="LOGIN_FAILED",
            resource_type="AUTH",
            resource_id=str(user.id),
            details={"username_or_email": username_or_email, "reason": "invalid_2fa_code"},
            ip_address=ip_address,
            user_agent=user_agent,
            success=False,
            error_message="Invalid or expired verification code",
        )
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")

    # Mark code as used and update last_login in single transaction
    verification_code.is_used = True
    user.last_login = datetime.utcnow()
    db.commit()  # Single commit for both operations

    # Create tokens (no extra DB query needed; role is already loaded via relationship)
    tokens = create_tokens(
        user_id=user.id,
        username=user.username,
        role_name=user.role.name if hasattr(user, "role") and user.role else None,
    )

    # Audit logging is now non-blocking (fire-and-forget)
    log_audit_event(
        db,
        user_id=user.id,
        action="LOGIN_SUCCESS",
        resource_type="AUTH",
        resource_id=str(user.id),
        details={"username_or_email": username_or_email},
        ip_address=ip_address,
        user_agent=user_agent,
        success=True,
    )

    # Include basic user info so the frontend can avoid an immediate /auth/me call
    user_response = UserResponse.from_orm(user)
    return TokenWithUser(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        token_type=tokens.token_type,
        expires_in=tokens.expires_in,
        user=user_response,
    )


@router.post("/token/refresh", response_model=Token)
def refresh_token(body: TokenRefresh, db: Session = Depends(get_db)) -> Any:
    try:
        payload = jwt.decode(body.refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = int(payload.get("sub"))
        username = payload.get("username")
        role_name = payload.get("role")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Inactive user")

    # Use the persisted role to refresh tokens (ignoring any stale JWT role claim)
    return create_tokens(
        user_id=user.id,
        username=user.username,
        role_name=user.role.name if hasattr(user, "role") and user.role else role_name,
    )


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_active_user)) -> Any:
    return current_user


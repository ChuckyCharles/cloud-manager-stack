from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Any
from datetime import timedelta, datetime
from jose import jwt, JWTError

from app.core.database import get_db
from app.core.config import settings
from app.core.security import verify_password, get_password_hash, get_current_active_user
from app.models.user import User, AuditLog
from app.schemas.auth import (
    UserRegister, UserLogin, UserResponse,
    Token, TokenRefresh, TokenData
)

router = APIRouter()


def create_tokens(*, user_id: int, username: str) -> Token:
    access_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    refresh_expires = timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES)

    now = datetime.utcnow()
    access_payload = {"sub": str(user_id), "username": username, "type": "access", "iat": now}
    access_payload["exp"] = now + access_expires

    refresh_payload = {"sub": str(user_id), "username": username, "type": "refresh", "iat": now}
    refresh_payload["exp"] = now + refresh_expires

    access_token = jwt.encode(access_payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    refresh_token = jwt.encode(refresh_payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

    return Token(access_token=access_token, refresh_token=refresh_token, expires_in=int(access_expires.total_seconds()))


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Session = Depends(get_db)) -> Any:
    # Check if email/username exist
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(User).filter(User.username == user_in.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")

    user = User(
        email=user_in.email,
        username=user_in.username,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        company=user_in.company,
        job_title=user_in.job_title,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return user


@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> Any:
    # Allow login via username or email
    user = db.query(User).filter((User.username == form_data.username) | (User.email == form_data.username)).first()
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect username/email or password")
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username/email or password")

    tokens = create_tokens(user_id=user.id, username=user.username)

    # Update last_login
    user.last_login = datetime.utcnow()
    db.add(user)
    db.commit()

    return tokens


@router.post("/token/refresh", response_model=Token)
def refresh_token(body: TokenRefresh, db: Session = Depends(get_db)) -> Any:
    try:
        payload = jwt.decode(body.refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = int(payload.get("sub"))
        username = payload.get("username")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Inactive user")

    return create_tokens(user_id=user.id, username=user.username)


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_active_user)) -> Any:
    return current_user


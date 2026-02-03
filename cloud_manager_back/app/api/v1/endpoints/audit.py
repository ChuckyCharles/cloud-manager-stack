from __future__ import annotations

import json
from typing import Any, Optional

from fastapi import APIRouter, Depends, Query, WebSocket
from sqlalchemy.orm import Session
from jose import JWTError, jwt

from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_active_user
from app.core.audit_logger import log_audit_event
from app.core.audit_realtime import audit_realtime
from app.models.user import AuditLog, User
from app.schemas.audit import AuditActivityIn, AuditLogListResponse, AuditLogOut


router = APIRouter()


def _safe_load_details(value: Optional[str]) -> Optional[dict[str, Any]]:
    if not value:
        return None
    try:
        parsed = json.loads(value)
        return parsed if isinstance(parsed, dict) else {"value": parsed}
    except Exception:
        return {"raw": value}


@router.get("/logs", response_model=AuditLogListResponse)
def list_audit_logs(
    limit: int = Query(default=200, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    action_prefix: Optional[str] = Query(default=None, description="Filter by action prefix, e.g. LOGIN or API"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> AuditLogListResponse:
    base_query = db.query(AuditLog, User.username).outerjoin(User, User.id == AuditLog.user_id)

    if not current_user.is_superuser:
        base_query = base_query.filter(AuditLog.user_id == current_user.id)

    if action_prefix:
        base_query = base_query.filter(AuditLog.action.like(f"{action_prefix}%"))

    total = base_query.count()

    rows = (
        base_query.order_by(AuditLog.timestamp.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    items: list[AuditLogOut] = []
    for audit, username in rows:
        items.append(
            AuditLogOut(
                id=audit.id,
                user_id=audit.user_id,
                username=username,
                action=audit.action,
                resource_type=audit.resource_type,
                resource_id=audit.resource_id,
                details=_safe_load_details(audit.details),
                ip_address=audit.ip_address,
                user_agent=audit.user_agent,
                timestamp=audit.timestamp,
                success=bool(audit.success),
                error_message=audit.error_message,
            )
        )

    return AuditLogListResponse(items=items, total=total)


@router.post("/activity", response_model=dict)
def log_user_activity(
    body: AuditActivityIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> dict:
    log_audit_event(
        db,
        user_id=current_user.id,
        action=f"ACTIVITY_{body.action}",
        resource_type=body.resource_type,
        resource_id=body.resource_id,
        details=body.details,
        success=True,
    )

    return {"status": "ok"}


@router.websocket("/ws")
async def audit_ws(websocket: WebSocket, token: str = Query(default=""), db: Session = Depends(get_db)):
    if not token:
        await websocket.close(code=1008)
        return

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "access":
            await websocket.close(code=1008)
            return
        user_id = int(payload.get("sub"))
    except (JWTError, ValueError):
        await websocket.close(code=1008)
        return

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        await websocket.close(code=1008)
        return

    await audit_realtime.connect(websocket, user_id=user.id, is_superuser=bool(user.is_superuser))

    try:
        while True:
            # Keep connection alive. Client doesn't need to send anything.
            await websocket.receive_text()
    except Exception:
        pass
    finally:
        await audit_realtime.disconnect(websocket)

import json
from datetime import datetime
from typing import Any, Optional
from concurrent.futures import ThreadPoolExecutor

import anyio
from sqlalchemy.orm import Session

from app.core.audit_realtime import audit_realtime
from app.models.user import AuditLog, User
from app.core.database import SessionLocal

# Thread pool for async audit logging - fire and forget
_audit_executor = ThreadPoolExecutor(max_workers=3, thread_name_prefix="audit")


def _safe_json_dumps(value: Any) -> Optional[str]:
    if value is None:
        return None
    if isinstance(value, str):
        return value
    try:
        return json.dumps(value)
    except Exception:
        return json.dumps({"_unserializable": str(value)})


def _safe_json_loads(value: Optional[str]) -> Optional[dict[str, Any]]:
    if not value:
        return None
    try:
        parsed = json.loads(value)
        return parsed if isinstance(parsed, dict) else {"value": parsed}
    except Exception:
        return {"raw": value}


def _write_audit_async(
    user_id: Optional[int],
    username: Optional[str],
    action: str,
    resource_type: Optional[str],
    resource_id: Optional[str],
    details_json: Optional[str],
    ip_address: Optional[str],
    user_agent: Optional[str],
    success: bool,
    error_message: Optional[str],
) -> None:
    """Background worker to persist audit log without blocking the request."""
    db = SessionLocal()
    try:
        audit = AuditLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details_json,
            ip_address=ip_address,
            user_agent=user_agent,
            success=success,
            error_message=error_message,
        )
        db.add(audit)
        db.commit()

        # Build payload for realtime subscribers
        payload = {
            "id": audit.id,
            "user_id": audit.user_id,
            "username": username,
            "action": audit.action,
            "resource_type": audit.resource_type,
            "resource_id": audit.resource_id,
            "details": _safe_json_loads(audit.details),
            "ip_address": audit.ip_address,
            "user_agent": audit.user_agent,
            "timestamp": audit.timestamp,
            "success": bool(audit.success),
            "error_message": audit.error_message,
        }

        try:
            anyio.from_thread.run(audit_realtime.publish, payload)
        except Exception:
            pass
    except Exception:
        # Silently fail - audit logging should never break the main flow
        pass
    finally:
        db.close()


def log_audit_event(
    db: Session,
    *,
    user_id: Optional[int],
    action: str,
    resource_type: Optional[str] = None,
    resource_id: Optional[str] = None,
    details: Any = None,
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
    success: bool = True,
    error_message: Optional[str] = None,
) -> None:
    """Queue an audit event for async persistence (non-blocking)."""
    # Get username synchronously if needed (fast query, already cached)
    username = None
    if user_id is not None:
        try:
            username = db.query(User.username).filter(User.id == user_id).scalar()
        except Exception:
            pass

    # Serialize details before sending to thread pool
    details_json = _safe_json_dumps(details)

    # Fire-and-forget: submit to thread pool without waiting
    _audit_executor.submit(
        _write_audit_async,
        user_id,
        username,
        action,
        resource_type,
        resource_id,
        details_json,
        ip_address,
        user_agent,
        success,
        error_message,
    )

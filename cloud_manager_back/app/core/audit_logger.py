import json
from typing import Any, Optional

import anyio
from sqlalchemy.orm import Session

from app.core.audit_realtime import audit_realtime
from app.models.user import AuditLog, User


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
) -> AuditLog:
    """Persist an audit event and push it to realtime subscribers."""

    audit = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=_safe_json_dumps(details),
        ip_address=ip_address,
        user_agent=user_agent,
        success=success,
        error_message=error_message,
    )
    db.add(audit)
    db.commit()
    db.refresh(audit)

    username = None
    if audit.user_id is not None:
        try:
            username = db.query(User.username).filter(User.id == audit.user_id).scalar()
        except Exception:
            username = None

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

    # Works when called from sync endpoints (FastAPI runs them in a worker thread).
    try:
        anyio.from_thread.run(audit_realtime.publish, payload)
    except Exception:
        # If we're not in an AnyIO worker thread (e.g. tests), we still keep the DB write.
        pass

    return audit

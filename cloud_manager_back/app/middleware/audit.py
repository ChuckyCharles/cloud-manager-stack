from __future__ import annotations

from typing import Optional

from jose import JWTError
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
from starlette.concurrency import run_in_threadpool

from app.core.database import SessionLocal
from app.core.config import settings
from app.core.audit_logger import log_audit_event
from jose import jwt


EXCLUDED_PATH_PREFIXES = (
    f"{settings.API_V1_STR}/audit",
)
EXCLUDED_PATHS = {
    f"{settings.API_V1_STR}/auth/login",
    f"{settings.API_V1_STR}/auth/login/verify",
}


def _extract_bearer_token(request: Request) -> Optional[str]:
    auth = request.headers.get("authorization") or request.headers.get("Authorization")
    if not auth:
        return None
    parts = auth.split(" ", 1)
    if len(parts) != 2:
        return None
    scheme, token = parts
    if scheme.lower() != "bearer" or not token:
        return None
    return token


def _decode_user_id(token: str) -> Optional[int]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "access":
            return None
        sub = payload.get("sub")
        return int(sub) if sub is not None else None
    except (JWTError, ValueError):
        return None


class AuditLogMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        if request.method in {"OPTIONS", "HEAD"}:
            return await call_next(request)

        path = request.url.path
        if path in EXCLUDED_PATHS or any(path.startswith(p) for p in EXCLUDED_PATH_PREFIXES):
            return await call_next(request)

        token = _extract_bearer_token(request)
        user_id = _decode_user_id(token) if token else None

        try:
            response = await call_next(request)
        except Exception as e:
            # Log failure if we have a user.
            if user_id is not None:
                await self._write_log(
                    request,
                    user_id=user_id,
                    status_code=500,
                    success=False,
                    error_message=str(e),
                )
            raise

        if user_id is not None:
            await self._write_log(
                request,
                user_id=user_id,
                status_code=response.status_code,
                success=response.status_code < 400,
                error_message=None,
            )

        return response

    async def _write_log(
        self,
        request: Request,
        *,
        user_id: int,
        status_code: int,
        success: bool,
        error_message: Optional[str],
    ) -> None:
        ip_address = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")

        details = {
            "method": request.method,
            "path": request.url.path,
            "query": str(request.url.query) if request.url.query else None,
            "status_code": status_code,
        }

        def _sync_write() -> None:
            db = SessionLocal()
            try:
                log_audit_event(
                    db,
                    user_id=user_id,
                    action="API_REQUEST",
                    resource_type="HTTP",
                    resource_id=request.url.path,
                    details=details,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    success=success,
                    error_message=error_message,
                )
            finally:
                db.close()

        await run_in_threadpool(_sync_write)

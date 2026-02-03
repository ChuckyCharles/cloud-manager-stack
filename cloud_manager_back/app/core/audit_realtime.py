import asyncio
import json
from typing import Any, Dict, Optional

from fastapi import WebSocket


class AuditRealtimeManager:
    def __init__(self) -> None:
        self._connections: dict[WebSocket, dict[str, Any]] = {}
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket, *, user_id: int, is_superuser: bool) -> None:
        await websocket.accept()
        async with self._lock:
            self._connections[websocket] = {
                "user_id": user_id,
                "is_superuser": is_superuser,
            }

    async def disconnect(self, websocket: WebSocket) -> None:
        async with self._lock:
            self._connections.pop(websocket, None)

    async def publish(self, event: Dict[str, Any]) -> None:
        """Broadcast an audit event to authorized websocket clients.

        Rules:
        - Superusers receive everything.
        - Normal users only receive events with matching user_id.
        - Events with user_id=None are only sent to superusers.
        """
        payload = json.dumps(event, default=str)

        async with self._lock:
            connections = list(self._connections.items())

        to_remove: list[WebSocket] = []
        event_user_id: Optional[int] = event.get("user_id")

        for ws, meta in connections:
            is_superuser = bool(meta.get("is_superuser"))
            user_id = meta.get("user_id")

            allowed = False
            if is_superuser:
                allowed = True
            elif event_user_id is not None and user_id == event_user_id:
                allowed = True

            if not allowed:
                continue

            try:
                await ws.send_text(payload)
            except Exception:
                to_remove.append(ws)

        for ws in to_remove:
            await self.disconnect(ws)


audit_realtime = AuditRealtimeManager()

from fastapi import APIRouter
from app.api.v1.endpoints import auth
from app.api.v1.endpoints import aws
from app.api.v1.endpoints import azure
from app.api.v1.endpoints import gcp
from app.api.v1.endpoints import kubernetes
from app.api.v1.endpoints import vmware
from app.api.v1.endpoints import openstack
from app.api.v1.endpoints import template
from app.api.v1.endpoints import cost_management
from app.api.v1.endpoints import ai_assistant
from app.api.v1.endpoints import audit

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(aws.router, prefix="/aws", tags=["aws"])
api_router.include_router(azure.router, prefix="/azure", tags=["azure"])
api_router.include_router(gcp.router, prefix="/gcp", tags=["gcp"])
api_router.include_router(kubernetes.router, prefix="/kubernetes", tags=["kubernetes"])
api_router.include_router(vmware.router, prefix="/vmware", tags=["vmware"])
api_router.include_router(openstack.router, prefix="/openstack", tags=["openstack"])
api_router.include_router(template.router, prefix="/templates", tags=["templates"])
api_router.include_router(cost_management.router, prefix="/cost-management", tags=["cost-management"])
api_router.include_router(ai_assistant.router, prefix="/ai-assistant", tags=["ai-assistant"])
api_router.include_router(audit.router, prefix="/audit", tags=["audit"])

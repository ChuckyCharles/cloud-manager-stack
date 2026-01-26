from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from app.core.kubernetes import KubernetesClient
from app.schemas.kubernetes import KubernetesNode, KubernetesDeployment, KubernetesPod, KubernetesService

router = APIRouter()

def get_kubernetes_client() -> KubernetesClient:
    return KubernetesClient()

@router.get("/nodes", response_model=List[KubernetesNode])
async def get_kubernetes_nodes(
    kube_client: KubernetesClient = Depends(get_kubernetes_client)
):
    """Get all Kubernetes nodes"""
    nodes = await kube_client.get_nodes()
    return nodes

@router.get("/deployments", response_model=List[KubernetesDeployment])
async def get_kubernetes_deployments(
    kube_client: KubernetesClient = Depends(get_kubernetes_client)
):
    """Get all Kubernetes deployments"""
    deployments = await kube_client.get_deployments()
    return deployments

@router.get("/pods", response_model=List[KubernetesPod])
async def get_kubernetes_pods(
    kube_client: KubernetesClient = Depends(get_kubernetes_client)
):
    """Get all Kubernetes pods"""
    pods = await kube_client.get_pods()
    return pods

@router.get("/services", response_model=List[KubernetesService])
async def get_kubernetes_services(
    kube_client: KubernetesClient = Depends(get_kubernetes_client)
):
    """Get all Kubernetes services"""
    services = await kube_client.get_services()
    return services

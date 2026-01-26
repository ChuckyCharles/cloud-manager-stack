from kubernetes import client, config
from kubernetes.client.rest import ApiException
from typing import List, Dict, Any, Optional
import datetime

class KubernetesClient:
    def __init__(self):
        # For development, always use mock data instead of trying to connect to real cluster
        # This prevents timeouts when no cluster is available
        self.v1 = None
        self.apps_v1 = None
        print("Using mock Kubernetes data for development")

    async def get_nodes(self) -> List[Dict]:
        if not self.v1:
            # Return mock data when no Kubernetes cluster is available
            return [
                {
                    "name": "k8s-master-01",
                    "status": "Ready",
                    "roles": ["master", "control-plane"],
                    "kubernetes_version": "v1.28.2",
                    "os_image": "Ubuntu 22.04.3 LTS",
                    "container_runtime_version": "containerd://1.7.2",
                    "kernel_version": "5.15.0-78-generic",
                    "internal_ip": "192.168.1.10",
                    "external_ip": "203.0.113.10",
                    "creation_timestamp": "2023-08-15T10:30:00Z"
                },
                {
                    "name": "k8s-worker-01",
                    "status": "Ready",
                    "roles": ["worker"],
                    "kubernetes_version": "v1.28.2",
                    "os_image": "Ubuntu 22.04.3 LTS",
                    "container_runtime_version": "containerd://1.7.2",
                    "kernel_version": "5.15.0-78-generic",
                    "internal_ip": "192.168.1.11",
                    "external_ip": None,
                    "creation_timestamp": "2023-08-15T10:35:00Z"
                },
                {
                    "name": "k8s-worker-02",
                    "status": "Ready",
                    "roles": ["worker"],
                    "kubernetes_version": "v1.28.2",
                    "os_image": "Ubuntu 22.04.3 LTS",
                    "container_runtime_version": "containerd://1.7.2",
                    "kernel_version": "5.15.0-78-generic",
                    "internal_ip": "192.168.1.12",
                    "external_ip": None,
                    "creation_timestamp": "2023-08-15T10:40:00Z"
                }
            ]
        try:
            nodes = self.v1.list_node().items
            formatted_nodes = []
            for node in nodes:
                status = "Unknown"
                for condition in node.status.conditions:
                    if condition.type == "Ready":
                        status = "Ready" if condition.status == "True" else "NotReady"
                        break
                
                roles = [label.split("/")[1] for label in node.metadata.labels if "node-role.kubernetes.io" in label]

                internal_ip = None
                external_ip = None
                if node.status.addresses:
                    for address in node.status.addresses:
                        if address.type == "InternalIP":
                            internal_ip = address.address
                        elif address.type == "ExternalIP":
                            external_ip = address.address

                formatted_nodes.append({
                    "name": node.metadata.name,
                    "status": status,
                    "roles": roles,
                    "kubernetes_version": node.status.node_info.kubelet_version,
                    "os_image": node.status.node_info.os_image,
                    "container_runtime_version": node.status.node_info.container_runtime_version,
                    "kernel_version": node.status.node_info.kernel_version,
                    "internal_ip": internal_ip,
                    "external_ip": external_ip,
                    "creation_timestamp": node.metadata.creation_timestamp.isoformat() if node.metadata.creation_timestamp else None
                })
            return formatted_nodes
        except ApiException as e:
            print(f"Error getting Kubernetes nodes: {e}")
            return []

    async def get_deployments(self) -> List[Dict]:
        if not self.apps_v1:
            # Return mock data when no Kubernetes cluster is available
            return [
                {
                    "name": "nginx-deployment",
                    "namespace": "default",
                    "replicas": 3,
                    "available_replicas": 3,
                    "updated_replicas": 3,
                    "ready_replicas": 3,
                    "creation_timestamp": "2023-08-15T11:00:00Z",
                    "strategy": {"type": "RollingUpdate"},
                    "labels": {"app": "nginx"}
                },
                {
                    "name": "api-deployment",
                    "namespace": "production",
                    "replicas": 5,
                    "available_replicas": 5,
                    "updated_replicas": 5,
                    "ready_replicas": 5,
                    "creation_timestamp": "2023-08-15T11:15:00Z",
                    "strategy": {"type": "RollingUpdate"},
                    "labels": {"app": "api", "tier": "backend"}
                },
                {
                    "name": "frontend-deployment",
                    "namespace": "production",
                    "replicas": 2,
                    "available_replicas": 2,
                    "updated_replicas": 2,
                    "ready_replicas": 2,
                    "creation_timestamp": "2023-08-15T11:30:00Z",
                    "strategy": {"type": "RollingUpdate"},
                    "labels": {"app": "frontend", "tier": "frontend"}
                }
            ]
        try:
            deployments = self.apps_v1.list_deployment_for_all_namespaces().items
            formatted_deployments = []
            for deployment in deployments:
                formatted_deployments.append({
                    "name": deployment.metadata.name,
                    "namespace": deployment.metadata.namespace,
                    "replicas": deployment.spec.replicas if deployment.spec.replicas is not None else 0,
                    "available_replicas": deployment.status.available_replicas if deployment.status.available_replicas is not None else 0,
                    "updated_replicas": deployment.status.updated_replicas if deployment.status.updated_replicas is not None else 0,
                    "ready_replicas": deployment.status.ready_replicas if deployment.status.ready_replicas is not None else 0,
                    "creation_timestamp": deployment.metadata.creation_timestamp.isoformat() if deployment.metadata.creation_timestamp else None,
                    "strategy": deployment.spec.strategy.to_dict() if deployment.spec.strategy else None,
                    "labels": deployment.metadata.labels
                })
            return formatted_deployments
        except ApiException as e:
            print(f"Error getting Kubernetes deployments: {e}")
            return []

    async def get_pods(self) -> List[Dict]:
        if not self.v1:
            # Return mock data when no Kubernetes cluster is available
            return [
                {
                    "name": "nginx-deployment-7d9c6c7b6-abc12",
                    "namespace": "default",
                    "status": "Running",
                    "node_name": "k8s-worker-01",
                    "pod_ip": "10.244.1.10",
                    "host_ip": "192.168.1.11",
                    "creation_timestamp": "2023-08-15T11:00:30Z",
                    "containers": [{"name": "nginx", "image": "nginx:1.21"}],
                    "labels": {"app": "nginx", "pod-template-hash": "7d9c6c7b6"}
                },
                {
                    "name": "nginx-deployment-7d9c6c7b6-def34",
                    "namespace": "default",
                    "status": "Running",
                    "node_name": "k8s-worker-02",
                    "pod_ip": "10.244.2.10",
                    "host_ip": "192.168.1.12",
                    "creation_timestamp": "2023-08-15T11:01:00Z",
                    "containers": [{"name": "nginx", "image": "nginx:1.21"}],
                    "labels": {"app": "nginx", "pod-template-hash": "7d9c6c7b6"}
                },
                {
                    "name": "api-deployment-8f4b2a1c5-ghi56",
                    "namespace": "production",
                    "status": "Running",
                    "node_name": "k8s-worker-01",
                    "pod_ip": "10.244.1.11",
                    "host_ip": "192.168.1.11",
                    "creation_timestamp": "2023-08-15T11:15:30Z",
                    "containers": [{"name": "api", "image": "myapp/api:v1.2.3"}],
                    "labels": {"app": "api", "tier": "backend", "pod-template-hash": "8f4b2a1c5"}
                }
            ]
        try:
            pods = self.v1.list_pod_for_all_namespaces().items
            formatted_pods = []
            for pod in pods:
                formatted_pods.append({
                    "name": pod.metadata.name,
                    "namespace": pod.metadata.namespace,
                    "status": pod.status.phase,
                    "node_name": pod.spec.node_name,
                    "pod_ip": pod.status.pod_ip,
                    "host_ip": pod.status.host_ip,
                    "creation_timestamp": pod.metadata.creation_timestamp.isoformat() if pod.metadata.creation_timestamp else None,
                    "containers": [c.to_dict() for c in pod.spec.containers] if pod.spec.containers else [],
                    "labels": pod.metadata.labels
                })
            return formatted_pods
        except ApiException as e:
            print(f"Error getting Kubernetes pods: {e}")
            return []

    async def get_services(self) -> List[Dict]:
        if not self.v1:
            # Return mock data when no Kubernetes cluster is available
            return [
                {
                    "name": "nginx-service",
                    "namespace": "default",
                    "type": "ClusterIP",
                    "cluster_ip": "10.96.0.100",
                    "external_ips": [],
                    "ports": [{"port": 80, "targetPort": 80, "protocol": "TCP"}],
                    "creation_timestamp": "2023-08-15T11:05:00Z",
                    "selector": {"app": "nginx"}
                },
                {
                    "name": "api-service",
                    "namespace": "production",
                    "type": "ClusterIP",
                    "cluster_ip": "10.96.1.100",
                    "external_ips": [],
                    "ports": [{"port": 8080, "targetPort": 8080, "protocol": "TCP"}],
                    "creation_timestamp": "2023-08-15T11:20:00Z",
                    "selector": {"app": "api"}
                },
                {
                    "name": "frontend-service",
                    "namespace": "production",
                    "type": "LoadBalancer",
                    "cluster_ip": "10.96.1.200",
                    "external_ips": ["203.0.113.100"],
                    "ports": [{"port": 80, "targetPort": 3000, "protocol": "TCP"}],
                    "creation_timestamp": "2023-08-15T11:35:00Z",
                    "selector": {"app": "frontend"}
                },
                {
                    "name": "kubernetes",
                    "namespace": "default",
                    "type": "ClusterIP",
                    "cluster_ip": "10.96.0.1",
                    "external_ips": [],
                    "ports": [{"port": 443, "targetPort": 6443, "protocol": "TCP"}],
                    "creation_timestamp": "2023-08-15T10:30:00Z",
                    "selector": None
                }
            ]
        try:
            services = self.v1.list_service_for_all_namespaces().items
            formatted_services = []
            for service in services:
                formatted_services.append({
                    "name": service.metadata.name,
                    "namespace": service.metadata.namespace,
                    "type": service.spec.type,
                    "cluster_ip": service.spec.cluster_ip,
                    "external_ips": service.spec.external_i_ps if service.spec.external_i_ps else [],
                    "ports": [p.to_dict() for p in service.spec.ports] if service.spec.ports else [],
                    "creation_timestamp": service.metadata.creation_timestamp.isoformat() if service.metadata.creation_timestamp else None,
                    "selector": service.spec.selector if service.spec.selector else None
                })
            return formatted_services
        except ApiException as e:
            print(f"Error getting Kubernetes services: {e}")
            return [] 
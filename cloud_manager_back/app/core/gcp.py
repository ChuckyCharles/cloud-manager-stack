try:
    from google.cloud import compute_v1, storage
    from google.oauth2 import service_account
    from google.api_core.exceptions import GoogleAPIError
    GCP_SDK_AVAILABLE = True
except ImportError:
    GCP_SDK_AVAILABLE = False
    print("[WARNING] GCP SDK not installed. GCP endpoints will not be available.")

from fastapi import HTTPException
from app.core.config import settings
from typing import Dict, List, Optional
import asyncio
import json


class GCPClient:
    def __init__(self):
        if not GCP_SDK_AVAILABLE:
            raise HTTPException(status_code=501, detail="GCP SDK not installed")

        self._credentials = None
        self._project_id = settings.GCP_PROJECT_ID
        self._clients = {}
        self._initialize_clients()

    def _initialize_clients(self):
        """Initialize GCP service clients"""
        try:
            # Use service account credentials if available
            if settings.GCP_CREDENTIALS_PATH:
                self._credentials = service_account.Credentials.from_service_account_file(
                    settings.GCP_CREDENTIALS_PATH
                )
            # Otherwise rely on Application Default Credentials

            # Initialize clients
            self.compute_client = compute_v1.InstancesClient(credentials=self._credentials)
            self.storage_client = storage.Client(
                project=self._project_id,
                credentials=self._credentials
            )

        except Exception as e:
            print(f"[WARNING] GCP credentials not configured: {str(e)}")
            # Don't fail, let GCP SDK handle missing credentials

    async def handle_gcp_error(self, error):
        error_message = str(error)
        if "Authentication" in error_message or "credentials" in error_message.lower():
            raise HTTPException(
                status_code=401,
                detail="GCP authentication failed. Please check your credentials."
            )
        elif "Permission" in error_message or "forbidden" in error_message.lower():
            raise HTTPException(
                status_code=403,
                detail="GCP authorization failed. Please check your permissions."
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=f"GCP Error: {error_message}"
            )

    async def get_instances(self) -> List[Dict]:
        """Get all compute instances"""
        try:
            instances = []
            request = compute_v1.AggregatedListInstancesRequest(
                project=self._project_id
            )

            for zone, response in self.compute_client.aggregated_list(request=request):
                for instance in response.instances:
                    instances.append({
                        'name': instance.name,
                        'zone': zone,
                        'machine_type': instance.machine_type.split('/')[-1],
                        'status': instance.status,
                        'network': instance.network_interfaces[0].network.split('/')[-1] if instance.network_interfaces else None
                    })
            return instances
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def get_storage_buckets(self) -> List[Dict]:
        """Get all storage buckets"""
        try:
            buckets = []
            for bucket in self.storage_client.list_buckets():
                buckets.append({
                    'name': bucket.name,
                    'location': bucket.location,
                    'storage_class': bucket.storage_class,
                    'created': bucket.time_created.isoformat() if bucket.time_created else None
                })
            return buckets
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def create_storage_bucket(self, name: str, location: str = "US"):
        """Create a storage bucket"""
        try:
            bucket = self.storage_client.bucket(name)
            bucket.location = location
            bucket.storage_class = "STANDARD"

            created_bucket = self.storage_client.create_bucket(bucket)
            return {
                'name': created_bucket.name,
                'location': created_bucket.location,
                'storage_class': created_bucket.storage_class,
                'created': created_bucket.time_created.isoformat() if created_bucket.time_created else None
            }
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def create_instance(self, name: str, zone: str = "us-central1-a", machine_type: str = "e2-micro"):
        """Create a compute instance"""
        try:
            instance = compute_v1.Instance()
            instance.name = name
            instance.machine_type = f"zones/{zone}/machineTypes/{machine_type}"

            # Configure disk
            disk = compute_v1.AttachedDisk()
            disk.auto_delete = True
            disk.boot = True
            disk.type = compute_v1.AttachedDisk.Type.PERSISTENT
            disk.initialize_params = compute_v1.AttachedDiskInitializeParams()
            disk.initialize_params.source_image = "projects/debian-cloud/global/images/family/debian-11"
            disk.initialize_params.disk_size_gb = 10
            instance.disks = [disk]

            # Configure network
            network_interface = compute_v1.NetworkInterface()
            network_interface.name = "default"
            instance.network_interfaces = [network_interface]

            request = compute_v1.InsertInstanceRequest()
            request.project = self._project_id
            request.zone = zone
            request.instance_resource = instance

            operation = self.compute_client.insert(request=request)
            # Wait for operation to complete
            operation.result()

            return {
                'name': name,
                'zone': zone,
                'machine_type': machine_type,
                'status': 'RUNNING'
            }
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)
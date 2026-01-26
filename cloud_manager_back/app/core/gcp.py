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

    async def get_machine_types(self, zone: str = "us-central1-a"):
        """Get available machine types for a zone"""
        try:
            # Use MachineTypesClient instead of InstancesClient
            machine_types_client = compute_v1.MachineTypesClient(credentials=self._credentials)
            request = compute_v1.ListMachineTypesRequest()
            request.project = self._project_id
            request.zone = zone
            
            response = machine_types_client.list(request=request)
            machine_types = []
            
            for machine_type in response:
                machine_types.append({
                    'name': machine_type.name,
                    'description': machine_type.description,
                    'guest_cpus': machine_type.guest_cpus,
                    'memory_mb': machine_type.memory_mb,
                    'zone': zone
                })
            
            return machine_types
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def get_zones(self):
        """Get available zones"""
        try:
            # Use ZonesClient instead of InstancesClient
            zones_client = compute_v1.ZonesClient(credentials=self._credentials)
            request = compute_v1.ListZonesRequest()
            request.project = self._project_id
            
            response = zones_client.list(request=request)
            zones = []
            
            for zone in response:
                zones.append({
                    'name': zone.name,
                    'description': zone.description,
                    'region': zone.region,
                    'status': zone.status
                })
            
            return zones
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def get_images(self):
        """Get available images"""
        try:
            # Use ImagesClient instead of InstancesClient
            images_client = compute_v1.ImagesClient(credentials=self._credentials)
            request = compute_v1.ListImagesRequest()
            request.project = "debian-cloud"
            
            response = images_client.list(request=request)
            images = []
            
            for image in response:
                if image.family and 'debian' in image.family.lower():
                    images.append({
                        'name': image.name,
                        'family': image.family,
                        'description': image.description,
                        'status': image.status,
                        'project': 'debian-cloud'
                    })
            
            return images[:10]  # Return first 10 images
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def create_instance(self, name: str, zone: str = "us-central1-a", machine_type: str = "e2-micro", image_family: str = "debian-11"):
        """Create a compute instance"""
        try:
            # Create instance object
            instance = compute_v1.Instance()
            instance.name = name
            instance.machine_type = f"zones/{zone}/machineTypes/{machine_type}"

            # Configure boot disk
            disk = compute_v1.AttachedDisk()
            disk.auto_delete = True
            disk.boot = True
            disk.type_ = "PERSISTENT"
            
            # Initialize disk parameters
            disk.initialize_params = compute_v1.AttachedDiskInitializeParams()
            disk.initialize_params.source_image = f"projects/debian-cloud/global/images/family/{image_family}"
            disk.initialize_params.disk_size_gb = 10
            disk.initialize_params.disk_type = f"zones/{zone}/diskTypes/pd-standard"
            
            instance.disks = [disk]

            # Configure network interface
            network_interface = compute_v1.NetworkInterface()
            network_interface.name = "default"
            # Enable external IP access
            access_config = compute_v1.AccessConfig()
            access_config.type_ = "ONE_TO_ONE_NAT"
            access_config.name = "External NAT"
            network_interface.access_configs = [access_config]
            instance.network_interfaces = [network_interface]

            # Create the instance
            request = compute_v1.InsertInstanceRequest()
            request.project = self._project_id
            request.zone = zone
            request.instance_resource = instance

            # Insert the instance
            operation = self.compute_client.insert(request=request)
            
            # Wait for the operation to complete
            result = operation.result()
            
            return {
                'name': name,
                'zone': zone,
                'machine_type': machine_type,
                'status': 'PROVISIONING',
                'operation_id': result.name if hasattr(result, 'name') else None
            }
        except GoogleAPIError as e:
            await self.handle_gcp_error(e)

    async def get_sql_instances(self):
        """Get Cloud SQL instances"""
        try:
            # Use REST API to get Cloud SQL instances
            import requests
            from google.auth.transport.requests import Request
            from google.oauth2 import service_account
            
            # Get access token
            credentials = service_account.Credentials.from_service_account_file(
                settings.GCP_CREDENTIALS_PATH,
                scopes=['https://www.googleapis.com/auth/cloud-platform']
            )
            credentials.refresh(Request())
            access_token = credentials.token
            
            # Make API call to Cloud SQL Admin API
            url = f"https://sqladmin.googleapis.com/v1/projects/{self._project_id}/instances"
            headers = {
                'Authorization': f'Bearer {access_token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.get(url, headers=headers)
            response.raise_for_status()
            
            instances = []
            for instance in response.json().get('items', []):
                instances.append({
                    'name': instance.get('name', ''),
                    'database_version': instance.get('databaseVersion', ''),
                    'region': instance.get('region', ''),
                    'status': instance.get('state', ''),
                    'tier': instance.get('settings', {}).get('tier', '')
                })
            
            return instances
        except Exception as e:
            print(f"Error fetching Cloud SQL instances: {str(e)}")
            return []

    async def create_sql_instance(self, name: str, database_version: str = "POSTGRES_13", 
                                 tier: str = "db-f1-micro", region: str = "us-central1"):
        """Create a Cloud SQL instance"""
        try:
            # Use REST API to create Cloud SQL instance
            import requests
            from google.auth.transport.requests import Request
            from google.oauth2 import service_account
            
            # Get access token
            credentials = service_account.Credentials.from_service_account_file(
                settings.GCP_CREDENTIALS_PATH,
                scopes=['https://www.googleapis.com/auth/cloud-platform']
            )
            credentials.refresh(Request())
            access_token = credentials.token
            
            # Prepare instance configuration
            instance_config = {
                "name": name,
                "databaseVersion": database_version,
                "region": region,
                "settings": {
                    "tier": tier,
                    "backupConfiguration": {
                        "enabled": True,
                        "startTime": "03:00"
                    },
                    "ipConfiguration": {
                        "ipv4Enabled": True,
                        "authorizedNetworks": []
                    }
                }
            }
            
            # Make API call to create instance
            url = f"https://sqladmin.googleapis.com/v1/projects/{self._project_id}/instances"
            headers = {
                'Authorization': f'Bearer {access_token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.post(url, headers=headers, json=instance_config)
            response.raise_for_status()
            
            return {
                'name': name,
                'database_version': database_version,
                'tier': tier,
                'region': region,
                'status': 'PENDING_CREATE',
                'operation_id': response.json().get('name', '')
            }
        except Exception as e:
            await self.handle_gcp_error(e)
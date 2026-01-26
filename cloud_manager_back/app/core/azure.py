try:
    from azure.identity import DefaultAzureCredential, ClientSecretCredential
    from azure.mgmt.compute import ComputeManagementClient
    from azure.mgmt.storage import StorageManagementClient
    from azure.mgmt.network import NetworkManagementClient
    from azure.core.exceptions import AzureError
    AZURE_SDK_AVAILABLE = True
except ImportError:
    AZURE_SDK_AVAILABLE = False
    print("[WARNING] Azure SDK not installed. Azure endpoints will not be available.")

from fastapi import HTTPException
from app.core.config import settings
from typing import Dict, List, Optional
import asyncio
import logging
import traceback

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)


# Global storage for Azure credentials (in production, use Redis or database)
_azure_credentials = {}

class AzureClient:
    
    def __init__(self):
        logger.info("[DEBUG] Initializing AzureClient")
        logger.info(f"[DEBUG] AZURE_SDK_AVAILABLE: {AZURE_SDK_AVAILABLE}")
        
        if not AZURE_SDK_AVAILABLE:
            logger.error("[DEBUG] Azure SDK not available - raising 501 error")
            raise HTTPException(status_code=501, detail="Azure SDK not installed")

        self._credential = None
        self._subscription_id = settings.AZURE_SUBSCRIPTION_ID
        self._client_id = None
        self._client_secret = None
        self._tenant_id = None
        self.compute_client = None
        self.storage_client = None
        self.network_client = None
        
        logger.info(f"[DEBUG] Azure subscription ID: {self._subscription_id}")
        self._clients = {}
        
        # Check for stored credentials first, then environment variables
        if _azure_credentials.get('client_id') and _azure_credentials.get('client_secret') and _azure_credentials.get('tenant_id'):
            logger.info("[DEBUG] Using stored Azure credentials")
            self.set_credentials(
                client_id=_azure_credentials['client_id'],
                client_secret=_azure_credentials['client_secret'],
                tenant_id=_azure_credentials['tenant_id'],
                subscription_id=_azure_credentials.get('subscription_id') or settings.AZURE_SUBSCRIPTION_ID
            )
        elif settings.AZURE_CLIENT_ID and settings.AZURE_CLIENT_SECRET and settings.AZURE_TENANT_ID:
            logger.info("[DEBUG] Using environment variable Azure credentials")
            self.set_credentials(
                client_id=settings.AZURE_CLIENT_ID,
                client_secret=settings.AZURE_CLIENT_SECRET,
                tenant_id=settings.AZURE_TENANT_ID,
                subscription_id=settings.AZURE_SUBSCRIPTION_ID
            )
        else:
            logger.info("[DEBUG] No Azure credentials found, using DefaultAzureCredential")
            self._initialize_clients()

    def set_credentials(self, client_id: str, client_secret: str, tenant_id: str, subscription_id: Optional[str] = None):
        """Set Azure credentials and reinitialize clients"""
        logger.info("[DEBUG] Setting Azure credentials")
        self._client_id = client_id
        self._client_secret = client_secret
        self._tenant_id = tenant_id
        if subscription_id:
            self._subscription_id = subscription_id
        
        # Store credentials globally
        _azure_credentials['client_id'] = client_id
        _azure_credentials['client_secret'] = client_secret
        _azure_credentials['tenant_id'] = tenant_id
        if subscription_id:
            _azure_credentials['subscription_id'] = subscription_id
        
        logger.info(f"[DEBUG] Using ClientSecretCredential with tenant_id={tenant_id}, client_id={client_id}")
        self._credential = ClientSecretCredential(
            tenant_id=tenant_id,
            client_id=client_id,
            client_secret=client_secret
        )
        
        # Reinitialize clients with new credentials
        self._initialize_clients()

    def _initialize_clients(self):
        """Initialize Azure service clients"""
        try:
            if not self._credential:
                logger.info("[DEBUG] No credential set, using DefaultAzureCredential")
                self._credential = DefaultAzureCredential()
            
            logger.info(f"[DEBUG] Using credential type: {type(self._credential)}")
            logger.info(f"[DEBUG] Subscription ID: {self._subscription_id}")

            # Initialize clients
            logger.info("[DEBUG] Initializing ComputeManagementClient")
            self.compute_client = ComputeManagementClient(
                credential=self._credential,
                subscription_id=self._subscription_id
            )
            
            logger.info("[DEBUG] Initializing StorageManagementClient")
            self.storage_client = StorageManagementClient(
                credential=self._credential,
                subscription_id=self._subscription_id
            )
            
            logger.info("[DEBUG] Initializing NetworkManagementClient")
            self.network_client = NetworkManagementClient(
                credential=self._credential,
                subscription_id=self._subscription_id
            )
            
            logger.info("[DEBUG] All Azure clients initialized successfully")

        except Exception as e:
            logger.error(f"[DEBUG] Azure credentials initialization failed: {type(e).__name__}: {str(e)}")
            logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
            # Don't fail, let Azure SDK handle missing credentials

    async def handle_azure_error(self, error):
        error_message = str(error)
        if "AuthenticationFailed" in error_message:
            raise HTTPException(
                status_code=401,
                detail="Azure authentication failed. Please check your credentials."
            )
        elif "AuthorizationFailed" in error_message:
            raise HTTPException(
                status_code=403,
                detail="Azure authorization failed. Please check your permissions."
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=f"Azure Error: {error_message}"
            )

    async def get_virtual_machines(self) -> List[Dict]:
        """Get all virtual machines"""
        try:
            vms = []
            async for vm in self.compute_client.virtual_machines.list_all():
                vms.append({
                    'name': vm.name,
                    'location': vm.location,
                    'vm_size': vm.hardware_profile.vm_size,
                    'os_type': vm.storage_profile.os_disk.os_type,
                    'power_state': vm.instance_view.statuses[1].display_status if vm.instance_view and vm.instance_view.statuses else 'Unknown'
                })
            return vms
        except AzureError as e:
            await self.handle_azure_error(e)

    async def get_storage_accounts(self) -> List[Dict]:
        """Get all storage accounts"""
        try:
            accounts = []
            async for account in self.storage_client.storage_accounts.list():
                accounts.append({
                    'name': account.name,
                    'location': account.location,
                    'kind': account.kind,
                    'sku': account.sku.name,
                    'status': 'Available'
                })
            return accounts
        except AzureError as e:
            await self.handle_azure_error(e)

    async def create_storage_account(self, name: str, location: str = "East US", sku: str = "Standard_LRS"):
        """Create a storage account"""
        logger.info(f"[DEBUG] Starting Storage creation: name={name}, location={location}, sku={sku}")
        
        try:
            logger.info("[DEBUG] Importing Azure storage models")
            from azure.mgmt.storage.models import StorageAccountCreateParameters, Sku, Kind

            logger.info("[DEBUG] Creating Storage configuration object")
            params = StorageAccountCreateParameters(
                sku=Sku(name=sku),
                kind=Kind.storage_v2,
                location=location,
                allow_blob_public_access=False,
                minimum_tls_version="TLS1_2"
            )
            
            logger.info(f"[DEBUG] Storage configuration created: {params}")
            logger.info(f"[DEBUG] Storage client available: {hasattr(self, 'storage_client')}")
            
            if not hasattr(self, 'storage_client') or self.storage_client is None:
                logger.error("[DEBUG] Storage client not initialized!")
                raise HTTPException(status_code=500, detail="Azure storage client not initialized")

            logger.info("[DEBUG] Calling Azure API to create Storage Account")
            async_poller = await self.storage_client.storage_accounts.begin_create(
                resource_group_name="Default-Resource-Group",  # Default RG
                account_name=name,
                parameters=params
            )

            logger.info("[DEBUG] Waiting for Storage creation to complete")
            result = await async_poller.result()
            
            logger.info(f"[DEBUG] Storage creation completed: {result}")
            response_data = {
                'name': result.name,
                'location': result.location,
                'status': 'Created'
            }
            logger.info(f"[DEBUG] Returning Storage data: {response_data}")
            return response_data
            
        except AzureError as e:
            logger.error(f"[DEBUG] AzureError in Storage creation: {type(e).__name__}: {str(e)}")
            logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
            await self.handle_azure_error(e)
        except Exception as e:
            logger.error(f"[DEBUG] Unexpected error in Storage creation: {type(e).__name__}: {str(e)}")
            logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
            raise HTTPException(status_code=500, detail=f"Unexpected error creating Storage: {str(e)}")

    async def create_virtual_machine(self, name: str, location: str = "East US", vm_size: str = "Standard_DS1_v2"):
        """Create a virtual machine"""
        logger.info(f"[DEBUG] Starting VM creation: name={name}, location={location}, vm_size={vm_size}")
        
        try:
            logger.info("[DEBUG] Importing Azure compute models")
            from azure.mgmt.compute.models import VirtualMachine, HardwareProfile, StorageProfile, OSProfile, NetworkProfile

            logger.info("[DEBUG] Creating VM configuration object")
            # This is a simplified VM creation - in production you'd need more parameters
            vm = VirtualMachine(
                location=location,
                hardware_profile=HardwareProfile(vm_size=vm_size),
                storage_profile=StorageProfile(),
                os_profile=OSProfile(
                    computer_name=name,
                    admin_username="azureuser",
                    admin_password="P@ssw0rd123!"  # In production, use secure password
                ),
                network_profile=NetworkProfile()
            )
            
            logger.info(f"[DEBUG] VM configuration created: {vm}")
            logger.info(f"[DEBUG] Compute client available: {hasattr(self, 'compute_client')}")
            
            if not hasattr(self, 'compute_client') or self.compute_client is None:
                logger.error("[DEBUG] Compute client not initialized!")
                raise HTTPException(status_code=500, detail="Azure compute client not initialized")

            logger.info("[DEBUG] Calling Azure API to create VM")
            async_poller = await self.compute_client.virtual_machines.begin_create_or_update(
                resource_group_name="Default-Resource-Group",
                vm_name=name,
                parameters=vm
            )

            logger.info("[DEBUG] Waiting for VM creation to complete")
            result = await async_poller.result()
            
            logger.info(f"[DEBUG] VM creation completed: {result}")
            response_data = {
                'name': result.name,
                'location': result.location,
                'vm_size': result.hardware_profile.vm_size,
                'status': 'Created'
            }
            logger.info(f"[DEBUG] Returning VM data: {response_data}")
            return response_data
            
        except AzureError as e:
            logger.error(f"[DEBUG] AzureError in VM creation: {type(e).__name__}: {str(e)}")
            logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
            await self.handle_azure_error(e)
        except Exception as e:
            logger.error(f"[DEBUG] Unexpected error in VM creation: {type(e).__name__}: {str(e)}")
            logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
            raise HTTPException(status_code=500, detail=f"Unexpected error creating VM: {str(e)}")
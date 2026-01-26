try:
    from azure.identity import DefaultAzureCredential, ClientSecretCredential
    from azure.mgmt.compute import ComputeManagementClient
    from azure.mgmt.storage import StorageManagementClient
    from azure.mgmt.network import NetworkManagementClient
    from azure.mgmt.resource import ResourceManagementClient
    from azure.core.exceptions import AzureError, ResourceNotFoundError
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
            raise HTTPException(status_code=501, detail="Azure SDK not installed. Run: pip install azure-identity azure-mgmt-compute azure-mgmt-storage azure-mgmt-network azure-mgmt-resource")

        self._credential = None
        self._subscription_id = settings.AZURE_SUBSCRIPTION_ID
        self._client_id = None
        self._client_secret = None
        self._tenant_id = None
        self.compute_client = None
        self.storage_client = None
        self.network_client = None
        self.resource_client = None
        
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
            
            logger.info("[DEBUG] Initializing ResourceManagementClient")
            self.resource_client = ResourceManagementClient(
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

    async def ensure_resource_group(self, resource_group_name: str, location: str) -> bool:
        """Ensure resource group exists, create if it doesn't"""
        logger.info(f"[DEBUG] Checking if resource group '{resource_group_name}' exists")
        
        try:
            loop = asyncio.get_event_loop()
            
            # Check if resource group exists
            def check_rg():
                try:
                    self.resource_client.resource_groups.get(resource_group_name)
                    return True
                except ResourceNotFoundError:
                    return False
            
            exists = await loop.run_in_executor(None, check_rg)
            
            if exists:
                logger.info(f"[DEBUG] Resource group '{resource_group_name}' already exists")
                return True
            
            # Create resource group
            logger.info(f"[DEBUG] Creating resource group '{resource_group_name}' in {location}")
            
            def create_rg():
                return self.resource_client.resource_groups.create_or_update(
                    resource_group_name,
                    {'location': location}
                )
            
            await loop.run_in_executor(None, create_rg)
            logger.info(f"[DEBUG] Resource group '{resource_group_name}' created successfully")
            return True
            
        except Exception as e:
            logger.error(f"[DEBUG] Error with resource group: {type(e).__name__}: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to ensure resource group: {str(e)}"
            )

    async def get_virtual_machines(self) -> List[Dict]:
        """Get all virtual machines"""
        try:
            loop = asyncio.get_event_loop()
            
            def list_vms():
                vms = []
                for vm in self.compute_client.virtual_machines.list_all():
                    vms.append({
                        'name': vm.name,
                        'location': vm.location,
                        'vm_size': vm.hardware_profile.vm_size if vm.hardware_profile else 'Unknown',
                        'os_type': vm.storage_profile.os_disk.os_type if vm.storage_profile and vm.storage_profile.os_disk else 'Unknown',
                        'power_state': 'Unknown'
                    })
                return vms
            
            vms = await loop.run_in_executor(None, list_vms)
            return vms
            
        except AzureError as e:
            await self.handle_azure_error(e)
        except Exception as e:
            logger.error(f"[DEBUG] Error listing VMs: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Error listing VMs: {str(e)}")

    async def get_storage_accounts(self) -> List[Dict]:
        """Get all storage accounts"""
        try:
            loop = asyncio.get_event_loop()
            
            def list_storage():
                accounts = []
                for account in self.storage_client.storage_accounts.list():
                    accounts.append({
                        'name': account.name,
                        'location': account.location,
                        'kind': account.kind,
                        'sku': account.sku.name,
                        'status': 'Available'
                    })
                return accounts
            
            accounts = await loop.run_in_executor(None, list_storage)
            return accounts
            
        except AzureError as e:
            await self.handle_azure_error(e)
        except Exception as e:
            logger.error(f"[DEBUG] Error listing storage accounts: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Error listing storage accounts: {str(e)}")

    async def create_storage_account(self, name: str, location: str = "East US", sku: str = "Standard_LRS", resource_group_name: str = "CloudManagerRG"):
        """Create a storage account"""
        logger.info(f"[DEBUG] Starting Storage creation: name={name}, location={location}, sku={sku}")
        
        try:
            # Ensure resource group exists
            await self.ensure_resource_group(resource_group_name, location)
            
            logger.info("[DEBUG] Importing Azure storage models")
            from azure.mgmt.storage.models import StorageAccountCreateParameters, Sku, Kind

            logger.info("[DEBUG] Creating Storage configuration object")
            params = StorageAccountCreateParameters(
                sku=Sku(name=sku),
                kind=Kind.STORAGE_V2,
                location=location,
                allow_blob_public_access=False,
                minimum_tls_version="TLS1_2"
            )
            
            logger.info(f"[DEBUG] Storage configuration created: {params}")
            
            if not hasattr(self, 'storage_client') or self.storage_client is None:
                logger.error("[DEBUG] Storage client not initialized!")
                raise HTTPException(status_code=500, detail="Azure storage client not initialized")

            logger.info("[DEBUG] Calling Azure API to create Storage Account")
            
            loop = asyncio.get_event_loop()
            
            def create_storage():
                poller = self.storage_client.storage_accounts.begin_create(
                    resource_group_name=resource_group_name,
                    account_name=name,
                    parameters=params
                )
                return poller.result()
            
            result = await loop.run_in_executor(None, create_storage)
            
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

    async def create_virtual_machine(
        self, 
        name: str, 
        location: str = "East US", 
        vm_size: str = "Standard_B1s",
        resource_group_name: str = "CloudManagerRG",
        admin_username: str = "azureuser",
        admin_password: str = "P@ssw0rd123!ComplexEnough"
    ):
        """Create a virtual machine with complete configuration"""
        logger.info(f"[DEBUG] Starting VM creation: name={name}, location={location}, vm_size={vm_size}")
        
        try:
            # Ensure resource group exists
            await self.ensure_resource_group(resource_group_name, location)
            
            logger.info("[DEBUG] Importing Azure compute and network models")
            from azure.mgmt.compute.models import (
                VirtualMachine, HardwareProfile, StorageProfile,
                OSProfile, NetworkProfile, ImageReference,
                OSDisk, DiskCreateOptionTypes, ManagedDiskParameters,
                NetworkInterfaceReference
            )
            from azure.mgmt.network.models import (
                NetworkInterface, NetworkInterfaceIPConfiguration,
                Subnet, VirtualNetwork, AddressSpace,
                PublicIPAddress, PublicIPAddressSku, PublicIPAddressSkuName
            )

            loop = asyncio.get_event_loop()
            
            # Step 1: Create Virtual Network
            logger.info("[DEBUG] Creating Virtual Network")
            vnet_name = f"{name}-vnet"
            
            def create_vnet():
                vnet_params = VirtualNetwork(
                    location=location,
                    address_space=AddressSpace(address_prefixes=['10.0.0.0/16'])
                )
                poller = self.network_client.virtual_networks.begin_create_or_update(
                    resource_group_name=resource_group_name,
                    virtual_network_name=vnet_name,
                    parameters=vnet_params
                )
                return poller.result()
            
            vnet = await loop.run_in_executor(None, create_vnet)
            logger.info(f"[DEBUG] VNet created: {vnet.name}")
            
            # Step 2: Create Subnet
            logger.info("[DEBUG] Creating Subnet")
            subnet_name = f"{name}-subnet"
            
            def create_subnet():
                subnet_params = Subnet(address_prefix='10.0.1.0/24')
                poller = self.network_client.subnets.begin_create_or_update(
                    resource_group_name=resource_group_name,
                    virtual_network_name=vnet_name,
                    subnet_name=subnet_name,
                    subnet_parameters=subnet_params
                )
                return poller.result()
            
            subnet = await loop.run_in_executor(None, create_subnet)
            logger.info(f"[DEBUG] Subnet created: {subnet.name}")
            
            # Step 3: Create Public IP
            logger.info("[DEBUG] Creating Public IP")
            public_ip_name = f"{name}-ip"
            
            def create_public_ip():
                public_ip_params = PublicIPAddress(
                    location=location,
                    sku=PublicIPAddressSku(name=PublicIPAddressSkuName.STANDARD),
                    public_ip_allocation_method='Static'
                )
                poller = self.network_client.public_ip_addresses.begin_create_or_update(
                    resource_group_name=resource_group_name,
                    public_ip_address_name=public_ip_name,
                    parameters=public_ip_params
                )
                return poller.result()
            
            public_ip = await loop.run_in_executor(None, create_public_ip)
            logger.info(f"[DEBUG] Public IP created: {public_ip.name}")
            
            # Step 4: Create Network Interface
            logger.info("[DEBUG] Creating Network Interface")
            nic_name = f"{name}-nic"
            
            def create_nic():
                nic_params = NetworkInterface(
                    location=location,
                    ip_configurations=[
                        NetworkInterfaceIPConfiguration(
                            name=f"{name}-ipconfig",
                            subnet=subnet,
                            public_ip_address=public_ip
                        )
                    ]
                )
                poller = self.network_client.network_interfaces.begin_create_or_update(
                    resource_group_name=resource_group_name,
                    network_interface_name=nic_name,
                    parameters=nic_params
                )
                return poller.result()
            
            nic = await loop.run_in_executor(None, create_nic)
            logger.info(f"[DEBUG] NIC created: {nic.name}")
            
            # Step 5: Create Virtual Machine
            logger.info("[DEBUG] Creating VM configuration object")
            vm_params = VirtualMachine(
                location=location,
                hardware_profile=HardwareProfile(vm_size=vm_size),
                storage_profile=StorageProfile(
                    image_reference=ImageReference(
                        publisher='Canonical',
                        offer='0001-com-ubuntu-server-jammy',
                        sku='22_04-lts-gen2',
                        version='latest'
                    ),
                    os_disk=OSDisk(
                        name=f"{name}-osdisk",
                        create_option=DiskCreateOptionTypes.FROM_IMAGE,
                        managed_disk=ManagedDiskParameters(
                            storage_account_type='Standard_LRS'
                        )
                    )
                ),
                os_profile=OSProfile(
                    computer_name=name,
                    admin_username=admin_username,
                    admin_password=admin_password
                ),
                network_profile=NetworkProfile(
                    network_interfaces=[
                        NetworkInterfaceReference(id=nic.id)
                    ]
                )
            )
            
            logger.info(f"[DEBUG] VM configuration created")
            
            if not hasattr(self, 'compute_client') or self.compute_client is None:
                logger.error("[DEBUG] Compute client not initialized!")
                raise HTTPException(status_code=500, detail="Azure compute client not initialized")

            logger.info("[DEBUG] Calling Azure API to create VM")
            
            def create_vm():
                poller = self.compute_client.virtual_machines.begin_create_or_update(
                    resource_group_name=resource_group_name,
                    vm_name=name,
                    parameters=vm_params
                )
                return poller.result()
            
            result = await loop.run_in_executor(None, create_vm)
            
            logger.info(f"[DEBUG] VM creation completed: {result}")
            response_data = {
                'name': result.name,
                'location': result.location,
                'vm_size': result.hardware_profile.vm_size,
                'status': 'Created',
                'public_ip': public_ip.ip_address if hasattr(public_ip, 'ip_address') else 'Pending'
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

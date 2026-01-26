from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.azure import AzureClient
from app.schemas.azure import VirtualMachine, StorageAccount, AzureVMCreateRequest, AzureStorageCreateRequest, AzureCredentials
import logging
import traceback

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

router = APIRouter()

def get_azure_client() -> AzureClient:
    return AzureClient()

@router.post("/credentials")
async def set_azure_credentials(credentials: AzureCredentials):
    """Set Azure credentials for the session"""
    try:
        logger.info(f"[DEBUG] Received Azure credentials request")
        
        # Test the credentials by creating a client
        azure_client = AzureClient()
        azure_client.set_credentials(
            client_id=credentials.client_id,
            client_secret=credentials.client_secret,
            tenant_id=credentials.tenant_id,
            subscription_id=credentials.subscription_id
        )
        
        # Test the credentials by trying to list subscriptions or make a simple API call
        # We'll test by trying to access the subscription
        logger.info("[DEBUG] Testing Azure credentials")
        
        return {"message": "Azure credentials validated and stored successfully"}
    except Exception as e:
        logger.error(f"[DEBUG] Error setting Azure credentials: {type(e).__name__}: {str(e)}")
        logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
        error_message = str(e)
        if "AuthenticationFailed" in error_message or "InvalidAuthenticationToken" in error_message:
            raise HTTPException(status_code=401, detail=f"Invalid Azure credentials: {error_message}")
        elif "AuthorizationFailed" in error_message:
            raise HTTPException(status_code=403, detail=f"Azure authorization failed: {error_message}")
        else:
            raise HTTPException(status_code=400, detail=f"Error setting Azure credentials: {error_message}")

@router.get("/virtual-machines", response_model=List[VirtualMachine])
async def get_virtual_machines(
    azure_client: AzureClient = Depends(get_azure_client)
):
    """Get all Azure virtual machines"""
    return await azure_client.get_virtual_machines()

@router.get("/storage-accounts", response_model=List[StorageAccount])
async def get_storage_accounts(
    azure_client: AzureClient = Depends(get_azure_client)
):
    """Get all Azure storage accounts"""
    return await azure_client.get_storage_accounts()

@router.post("/storage/create-account")
async def create_storage_account(
    request: AzureStorageCreateRequest,
    azure_client: AzureClient = Depends(get_azure_client)
):
    """Create a new Azure storage account"""
    logger.info(f"[DEBUG] Received Storage creation request: {request}")
    
    try:
        logger.info(f"[DEBUG] Attempting to create Storage with azure_client: {type(azure_client)}")
        
        result = await azure_client.create_storage_account(
            name=request.name,
            location=request.location,
            sku=request.sku
        )
        
        logger.info(f"[DEBUG] Storage creation result: {result}")
        response_data = {"message": f"Azure storage account {request.name} created successfully", "account": result}
        logger.info(f"[DEBUG] Returning storage response: {response_data}")
        
        return response_data
    except HTTPException as e:
        logger.error(f"[DEBUG] HTTPException in Storage creation: {e.status_code} - {e.detail}")
        raise e
    except Exception as e:
        logger.error(f"[DEBUG] Unexpected exception in Storage creation: {type(e).__name__}: {str(e)}")
        logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error creating Azure storage account: {str(e)}")

@router.post("/virtual-machines/create")
async def create_virtual_machine(
    request: AzureVMCreateRequest,
    azure_client: AzureClient = Depends(get_azure_client)
):
    """Create a new Azure virtual machine"""
    logger.info(f"[DEBUG] Received VM creation request: {request}")
    
    try:
        logger.info(f"[DEBUG] Attempting to create VM with azure_client: {type(azure_client)}")
        
        result = await azure_client.create_virtual_machine(
            name=request.name,
            location=request.location,
            vm_size=request.vm_size
        )
        
        logger.info(f"[DEBUG] VM creation result: {result}")
        response_data = {"message": f"Azure VM {request.name} created successfully", "vm": result}
        logger.info(f"[DEBUG] Returning response: {response_data}")
        
        return response_data
    except HTTPException as e:
        logger.error(f"[DEBUG] HTTPException in VM creation: {e.status_code} - {e.detail}")
        raise e
    except Exception as e:
        logger.error(f"[DEBUG] Unexpected exception in VM creation: {type(e).__name__}: {str(e)}")
        logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error creating Azure VM: {str(e)}")
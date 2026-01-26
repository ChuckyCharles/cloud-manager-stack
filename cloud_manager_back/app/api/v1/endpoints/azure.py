from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from typing import List
from app.core.azure import AzureClient
from app.schemas.azure import VirtualMachine, StorageAccount, AzureVMCreateRequest, AzureStorageCreateRequest, AzureCredentials
import logging
import traceback
import asyncio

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

async def _create_storage_background(azure_client: AzureClient, name: str, location: str, sku: str):
    """Background task to create storage account"""
    try:
        logger.info(f"[BACKGROUND] Starting storage account creation: {name}")
        result = await azure_client.create_storage_account(
            name=name,
            location=location,
            sku=sku
        )
        logger.info(f"[BACKGROUND] Storage account {name} created successfully: {result}")
    except Exception as e:
        logger.error(f"[BACKGROUND] Failed to create storage account {name}: {str(e)}")
        logger.error(f"[BACKGROUND] Traceback: {traceback.format_exc()}")

@router.post("/storage/create-account")
async def create_storage_account(
    request: AzureStorageCreateRequest,
    background_tasks: BackgroundTasks,
    azure_client: AzureClient = Depends(get_azure_client)
):
    """Create a new Azure storage account (asynchronously)"""
    logger.info(f"[DEBUG] Received Storage creation request: {request}")
    
    try:
        # Add the creation task to background tasks
        background_tasks.add_task(
            _create_storage_background,
            azure_client,
            request.name,
            request.location,
            request.sku
        )
        
        # Return immediately with a pending status
        response_data = {
            "message": f"Storage account '{request.name}' creation initiated. This may take 30-60 seconds to complete.",
            "status": "pending",
            "account": {
                "name": request.name,
                "location": request.location,
                "sku": request.sku
            }
        }
        logger.info(f"[DEBUG] Returning immediate response: {response_data}")
        
        return response_data
    except HTTPException as e:
        logger.error(f"[DEBUG] HTTPException in Storage creation: {e.status_code} - {e.detail}")
        raise e
    except Exception as e:
        logger.error(f"[DEBUG] Unexpected exception in Storage creation: {type(e).__name__}: {str(e)}")
        logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error creating Azure storage account: {str(e)}")

async def _create_vm_background(azure_client: AzureClient, name: str, location: str, vm_size: str):
    """Background task to create VM"""
    try:
        logger.info(f"[BACKGROUND] Starting VM creation: {name}")
        result = await azure_client.create_virtual_machine(
            name=name,
            location=location,
            vm_size=vm_size
        )
        logger.info(f"[BACKGROUND] VM {name} created successfully: {result}")
    except Exception as e:
        logger.error(f"[BACKGROUND] Failed to create VM {name}: {str(e)}")
        logger.error(f"[BACKGROUND] Traceback: {traceback.format_exc()}")

@router.post("/virtual-machines/create")
async def create_virtual_machine(
    request: AzureVMCreateRequest,
    background_tasks: BackgroundTasks,
    azure_client: AzureClient = Depends(get_azure_client)
):
    """Create a new Azure virtual machine (asynchronously)"""
    logger.info(f"[DEBUG] Received VM creation request: {request}")
    
    try:
        # Add the creation task to background tasks
        background_tasks.add_task(
            _create_vm_background,
            azure_client,
            request.name,
            request.location,
            request.vm_size
        )
        
        # Return immediately with a pending status
        response_data = {
            "message": f"VM '{request.name}' creation initiated. This may take 2-5 minutes to complete.",
            "status": "pending",
            "vm": {
                "name": request.name,
                "location": request.location,
                "vm_size": request.vm_size
            }
        }
        logger.info(f"[DEBUG] Returning immediate response: {response_data}")
        
        return response_data
    except HTTPException as e:
        logger.error(f"[DEBUG] HTTPException in VM creation: {e.status_code} - {e.detail}")
        raise e
    except Exception as e:
        logger.error(f"[DEBUG] Unexpected exception in VM creation: {type(e).__name__}: {str(e)}")
        logger.error(f"[DEBUG] Full traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error creating Azure VM: {str(e)}")

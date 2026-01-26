from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class VirtualMachine(BaseModel):
    name: str
    location: str
    vm_size: str
    os_type: Optional[str] = None
    power_state: Optional[str] = None

    class Config:
        from_attributes = True


class StorageAccount(BaseModel):
    name: str
    location: str
    kind: str
    sku: str
    status: str

    class Config:
        from_attributes = True


class AzureVMCreateRequest(BaseModel):
    name: str
    location: str = "East US"
    vm_size: str = "Standard_DS1_v2"


class AzureStorageCreateRequest(BaseModel):
    name: str
    location: str = "East US"
    sku: str = "Standard_LRS"


class AzureCredentials(BaseModel):
    client_id: str
    client_secret: str
    tenant_id: str
    subscription_id: str
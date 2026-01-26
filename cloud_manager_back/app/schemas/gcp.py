from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class GCPInstance(BaseModel):
    name: str
    zone: str
    machine_type: str
    status: str
    network: Optional[str] = None

    class Config:
        from_attributes = True


class GCPBucket(BaseModel):
    name: str
    location: str
    storage_class: str
    created: Optional[datetime] = None

    class Config:
        from_attributes = True


class GCPInstanceCreateRequest(BaseModel):
    name: str
    zone: str = "us-central1-a"
    machine_type: str = "e2-micro"
    image_family: str = "debian-11"


class GCPBucketCreateRequest(BaseModel):
    name: str
    location: str = "US"
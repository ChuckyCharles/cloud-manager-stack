from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.core.gcp import GCPClient
from app.schemas.gcp import GCPInstance, GCPBucket, GCPInstanceCreateRequest, GCPBucketCreateRequest

router = APIRouter()

def get_gcp_client() -> GCPClient:
    return GCPClient()

@router.get("/instances", response_model=List[GCPInstance])
async def get_instances(
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Get all GCP compute instances"""
    return await gcp_client.get_instances()

@router.get("/storage/buckets", response_model=List[GCPBucket])
async def get_storage_buckets(
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Get all GCP storage buckets"""
    return await gcp_client.get_storage_buckets()

@router.post("/storage/create-bucket")
async def create_storage_bucket(
    request: GCPBucketCreateRequest,
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Create a new GCP storage bucket"""
    try:
        result = await gcp_client.create_storage_bucket(
            name=request.name,
            location=request.location
        )
        return {"message": f"GCP storage bucket {request.name} created successfully", "bucket": result}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating GCP storage bucket: {str(e)}")

@router.post("/instances/create")
async def create_instance(
    request: GCPInstanceCreateRequest,
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Create a new GCP compute instance"""
    try:
        result = await gcp_client.create_instance(
            name=request.name,
            zone=request.zone,
            machine_type=request.machine_type
        )
        return {"message": f"GCP instance {request.name} created successfully", "instance": result}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating GCP instance: {str(e)}")
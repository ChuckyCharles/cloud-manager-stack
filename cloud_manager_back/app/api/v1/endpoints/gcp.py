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

@router.get("/zones")
async def get_zones(
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Get available GCP zones"""
    try:
        zones = await gcp_client.get_zones()
        return zones
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching GCP zones: {str(e)}")

@router.get("/machine-types")
async def get_machine_types(
    zone: str = "us-central1-a",
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Get available machine types for a zone"""
    try:
        machine_types = await gcp_client.get_machine_types(zone)
        return machine_types
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching machine types: {str(e)}")

@router.get("/images")
async def get_images(
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Get available GCP images"""
    try:
        images = await gcp_client.get_images()
        return images
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching GCP images: {str(e)}")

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
            machine_type=request.machine_type,
            image_family=getattr(request, 'image_family', 'debian-11')
        )
        return {"message": f"GCP instance {request.name} created successfully", "instance": result}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating GCP instance: {str(e)}")

@router.get("/sql/instances")
async def get_sql_instances(
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Get Cloud SQL instances"""
    try:
        instances = await gcp_client.get_sql_instances()
        return instances
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching Cloud SQL instances: {str(e)}")

@router.post("/sql/instances/create")
async def create_sql_instance(
    request: dict,
    gcp_client: GCPClient = Depends(get_gcp_client)
):
    """Create a new Cloud SQL instance"""
    try:
        result = await gcp_client.create_sql_instance(
            name=request.get('name'),
            database_version=request.get('database_version', 'POSTGRES_13'),
            tier=request.get('tier', 'db-f1-micro'),
            region=request.get('region', 'us-central1')
        )
        return {"message": f"Cloud SQL instance {request.get('name')} created successfully", "instance": result}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating Cloud SQL instance: {str(e)}")
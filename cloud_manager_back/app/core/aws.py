import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
from fastapi import HTTPException
from app.core.config import settings
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import asyncio
import concurrent.futures

# Global storage for AWS credentials (in production, use Redis or database)
_aws_credentials: Dict[str, str] = {}

class AWSClient:
    def __init__(self):
        self._session = None
        self._clients = {}

        region = _aws_credentials.get('region') or settings.AWS_REGION
        self.config = Config(
            region_name=region,
            retries=dict(
                max_attempts=3
            )
        )

        # Prefer credentials set via API (in-memory) over env vars
        if _aws_credentials.get('access_key_id') and _aws_credentials.get('secret_access_key'):
            self._session = boto3.Session(
                aws_access_key_id=_aws_credentials['access_key_id'],
                aws_secret_access_key=_aws_credentials['secret_access_key'],
                region_name=region,
            )

        self._initialize_clients()

    def _initialize_clients(self):
        """Initialize AWS service clients"""
        # Credentials validation handled by boto3 at runtime

        if self._session:
            # Use session credentials if available
            self.ec2 = self._session.client('ec2', config=self.config)
            self.s3 = self._session.client('s3', config=self.config)
            self.iam = self._session.client('iam', config=self.config)
            self.cloudwatch = self._session.client('cloudwatch', config=self.config)
            self.rds = self._session.client('rds', config=self.config)
            self.lambda_client = self._session.client('lambda', config=self.config)
        else:
            # Use environment variables or default credentials
            # This will automatically use AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY from environment
            self.ec2 = boto3.client(
                'ec2',
                config=self.config,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION
            )
            self.s3 = boto3.client(
                's3',
                config=self.config,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION
            )
            self.iam = boto3.client(
                'iam',
                config=self.config,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION
            )
            self.cloudwatch = boto3.client(
                'cloudwatch',
                config=self.config,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION
            )
            self.rds = boto3.client(
                'rds',
                config=self.config,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION
            )
            self.lambda_client = boto3.client(
                'lambda',
                config=self.config,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION
            )

    def set_credentials(self, access_key_id: str, secret_access_key: str, region: str):
        """Set AWS credentials for the session"""
        _aws_credentials['access_key_id'] = access_key_id
        _aws_credentials['secret_access_key'] = secret_access_key
        _aws_credentials['region'] = region

        self._session = boto3.Session(
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
            region_name=region
        )

        # Update config to match provided region
        self.config = Config(
            region_name=region,
            retries=dict(max_attempts=3)
        )

        self._initialize_clients()

    async def handle_aws_error(self, error: ClientError):
        error_code = error.response['Error']['Code']
        error_message = error.response['Error']['Message']
        
        if error_code == 'ThrottlingException':
            raise HTTPException(
                status_code=429,
                detail="AWS API rate limit exceeded. Please try again later."
            )
        elif error_code == 'AccessDeniedException':
            raise HTTPException(
                status_code=403,
                detail="Access denied to AWS resource."
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=f"AWS Error: {error_message}"
            )

    async def get_ec2_instances(self) -> List[Dict]:
        try:
            response = self.ec2.describe_instances()
            instances = []
            for reservation in response['Reservations']:
                for instance in reservation['Instances']:
                    instances.append({
                        'InstanceId': instance['InstanceId'],
                        'InstanceType': instance['InstanceType'],
                        'State': instance['State'],
                        'LaunchTime': instance['LaunchTime'].isoformat(),
                        'Tags': instance.get('Tags', []),
                        'PublicIpAddress': instance.get('PublicIpAddress'),
                        'PrivateIpAddress': instance.get('PrivateIpAddress')
                    })
            return instances
        except ClientError as e:
            await self.handle_aws_error(e)

    def _get_bucket_location_sync(self, bucket_name: str) -> str:
        """Get bucket location synchronously (for thread pool execution)"""
        try:
            location = self.s3.get_bucket_location(Bucket=bucket_name)
            return location['LocationConstraint'] or 'us-east-1'
        except Exception:
            return 'unknown'

    async def get_s3_buckets(self) -> List[Dict]:
        """Optimized S3 buckets listing with concurrent location lookups"""
        try:
            print(f"[DEBUG] Starting S3 bucket listing")
            response = self.s3.list_buckets()
            buckets_raw = response.get('Buckets', [])
            print(f"[DEBUG] Found {len(buckets_raw)} buckets")
            
            if not buckets_raw:
                return []
            
            buckets = []
            
            # Option 1: Fast mode - skip location lookup for performance
            # Use this if you have many buckets and don't need exact regions
            SKIP_LOCATION_LOOKUP = len(buckets_raw) > 10  # Skip if more than 10 buckets
            
            if SKIP_LOCATION_LOOKUP:
                print(f"[DEBUG] Skipping location lookup for performance (>10 buckets)")
                for bucket in buckets_raw:
                    buckets.append({
                        'name': bucket['Name'],
                        'creation_date': bucket['CreationDate'].isoformat(),
                        'region': 'us-east-1'  # Default region
                    })
            else:
                # Option 2: Concurrent location lookup for better performance
                print(f"[DEBUG] Using concurrent location lookup")
                
                # Create a thread pool for concurrent location lookups
                loop = asyncio.get_event_loop()
                with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
                    # Submit all location lookup tasks
                    location_tasks = {
                        bucket['Name']: loop.run_in_executor(
                            executor, 
                            self._get_bucket_location_sync, 
                            bucket['Name']
                        )
                        for bucket in buckets_raw
                    }
                    
                    # Wait for all tasks to complete with timeout
                    try:
                        locations = await asyncio.wait_for(
                            asyncio.gather(*location_tasks.values(), return_exceptions=True),
                            timeout=10.0  # 10 second timeout
                        )
                        
                        # Map results back to bucket names
                        bucket_locations = {
                            name: locations[i] if not isinstance(locations[i], Exception) else 'unknown'
                            for i, name in enumerate(location_tasks.keys())
                        }
                        
                    except asyncio.TimeoutError:
                        print(f"[DEBUG] Location lookup timed out, using defaults")
                        bucket_locations = {bucket['Name']: 'unknown' for bucket in buckets_raw}
                
                # Build final bucket list
                for bucket in buckets_raw:
                    buckets.append({
                        'name': bucket['Name'],
                        'creation_date': bucket['CreationDate'].isoformat(),
                        'region': bucket_locations.get(bucket['Name'], 'unknown')
                    })
            
            print(f"[DEBUG] Returning {len(buckets)} buckets")
            return buckets
            
        except ClientError as e:
            print(f"[DEBUG] ClientError in get_s3_buckets: {e}")
            await self.handle_aws_error(e)
        except Exception as e:
            print(f"[DEBUG] Unexpected error in get_s3_buckets: {e}")
            raise

    async def get_rds_instances(self) -> List[Dict]:
        try:
            response = self.rds.describe_db_instances()
            instances = []
            for instance in response['DBInstances']:
                instances.append({
                    'id': instance['DBInstanceIdentifier'],
                    'engine': instance['Engine'],
                    'status': instance['DBInstanceStatus'],
                    'size': instance['DBInstanceClass'],
                    'storage': instance['AllocatedStorage']
                })
            return instances
        except ClientError as e:
            await self.handle_aws_error(e)

    async def get_lambda_functions(self) -> List[Dict]:
        try:
            response = self.lambda_client.list_functions()
            functions = []
            for function in response['Functions']:
                functions.append({
                    'name': function['FunctionName'],
                    'runtime': function['Runtime'],
                    'memory_size': function['MemorySize'],
                    'timeout': function['Timeout'],
                    'last_modified': function['LastModified']
                })
            return functions
        except ClientError as e:
            await self.handle_aws_error(e)

    async def get_cloudwatch_metrics(self, namespace: str, metric_name: str) -> List[Dict]:
        try:
            response = self.cloudwatch.get_metric_statistics(
                Namespace=namespace,
                MetricName=metric_name,
                StartTime=datetime.utcnow() - timedelta(hours=1),
                EndTime=datetime.utcnow(),
                Period=300,
                Statistics=['Average']
            )
            return response['Datapoints']
        except ClientError as e:
            await self.handle_aws_error(e)

    async def get_vpcs(self) -> List[Dict]:
        try:
            response = self.ec2.describe_vpcs()
            vpcs = []
            for vpc in response['Vpcs']:
                vpcs.append({
                    'id': vpc['VpcId'],
                    'state': vpc['State'],
                    'cidr_block': vpc['CidrBlock']
                })
            return vpcs
        except ClientError as e:
            await self.handle_aws_error(e)

    async def launch_instance(self, image_id: str, instance_type: str, min_count: int = 1, max_count: int = 1, key_name: Optional[str] = None, username: Optional[str] = None, instance_name: Optional[str] = None):
        try:
            params = {
                "ImageId": image_id,
                "InstanceType": instance_type,
                "MinCount": min_count,
                "MaxCount": max_count,
            }
            if key_name:
                params["KeyName"] = key_name

            # If username is provided, create user data script to create the user
            if username:
                user_data_script = f"""#!/bin/bash
useradd -m -s /bin/bash {username}
echo '{username}:password123' | chpasswd
usermod -aG sudo {username}
echo '{username} ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers.d/{username}
chmod 0440 /etc/sudoers.d/{username}
"""
                import base64
                params["UserData"] = base64.b64encode(user_data_script.encode()).decode()

            # Add instance name as a tag if provided
            if instance_name:
                params["TagSpecifications"] = [{
                    "ResourceType": "instance",
                    "Tags": [
                        {"Key": "Name", "Value": instance_name}
                    ]
                }]

            response = self.ec2.run_instances(**params)
            return response['Instances']
        except ClientError as e:
            await self.handle_aws_error(e)

    async def get_ec2_images(self) -> List[Dict]:
        """Get EC2 images with OS categorization for dropdown selection"""
        try:
            print(f"[DEBUG] Getting EC2 images with OS categorization")
            
            # Get images from multiple sources for better variety
            images = []
            
            # Try Amazon Linux 2 images first
            try:
                amazon_response = self.ec2.describe_images(
                    Owners=['amazon'],
                    Filters=[
                        {'Name': 'state', 'Values': ['available']},
                        {'Name': 'image-type', 'Values': ['machine']},
                        {'Name': 'name', 'Values': ['amzn2-ami-hvm-*']},
                        {'Name': 'architecture', 'Values': ['x86_64']}
                    ],
                    MaxResults=10
                )
                
                for image in amazon_response.get('Images', []):
                    images.append({
                        'ImageId': image['ImageId'],
                        'Name': image.get('Name', 'N/A'),
                        'Description': image.get('Description', 'N/A')[:100],
                        'CreationDate': image['CreationDate'],
                        'State': image['State'],
                        'Architecture': image['Architecture'],
                        'PlatformDetails': image.get('PlatformDetails', 'Linux/UNIX'),
                        'UsageOperation': image.get('UsageOperation', 'N/A'),
                        'OwnerId': image['OwnerId'],
                        'OS': 'Amazon Linux 2',
                        'OSFamily': 'Linux'
                    })
            except Exception as e:
                print(f"[DEBUG] Amazon Linux 2 images not found: {e}")
            
            # Try Ubuntu images
            try:
                ubuntu_response = self.ec2.describe_images(
                    Owners=['099720109477'],  # Canonical (Ubuntu)
                    Filters=[
                        {'Name': 'state', 'Values': ['available']},
                        {'Name': 'image-type', 'Values': ['machine']},
                        {'Name': 'name', 'Values': ['ubuntu/images/hvm-ssd/ubuntu-focal-20.04-amd64-server-*']},
                        {'Name': 'architecture', 'Values': ['x86_64']}
                    ],
                    MaxResults=5
                )
                
                for image in ubuntu_response.get('Images', []):
                    images.append({
                        'ImageId': image['ImageId'],
                        'Name': image.get('Name', 'N/A'),
                        'Description': image.get('Description', 'N/A')[:100],
                        'CreationDate': image['CreationDate'],
                        'State': image['State'],
                        'Architecture': image['Architecture'],
                        'PlatformDetails': image.get('PlatformDetails', 'Linux/UNIX'),
                        'UsageOperation': image.get('UsageOperation', 'N/A'),
                        'OwnerId': image['OwnerId'],
                        'OS': 'Ubuntu 20.04 LTS',
                        'OSFamily': 'Linux'
                    })
            except Exception as e:
                print(f"[DEBUG] Ubuntu images not found: {e}")
            
            # Try Windows images
            try:
                windows_response = self.ec2.describe_images(
                    Owners=['amazon'],
                    Filters=[
                        {'Name': 'state', 'Values': ['available']},
                        {'Name': 'image-type', 'Values': ['machine']},
                        {'Name': 'name', 'Values': ['Windows_Server-2019-English-Full-Base-*']},
                        {'Name': 'architecture', 'Values': ['x86_64']}
                    ],
                    MaxResults=5
                )
                
                for image in windows_response.get('Images', []):
                    images.append({
                        'ImageId': image['ImageId'],
                        'Name': image.get('Name', 'N/A'),
                        'Description': image.get('Description', 'N/A')[:100],
                        'CreationDate': image['CreationDate'],
                        'State': image['State'],
                        'Architecture': image['Architecture'],
                        'PlatformDetails': image.get('PlatformDetails', 'Windows'),
                        'UsageOperation': image.get('UsageOperation', 'N/A'),
                        'OwnerId': image['OwnerId'],
                        'OS': 'Windows Server 2019',
                        'OSFamily': 'Windows'
                    })
            except Exception as e:
                print(f"[DEBUG] Windows images not found: {e}")
            
            # If no specific images found, get any available images as fallback
            if len(images) == 0:
                print(f"[DEBUG] No specific images found, getting any available images as fallback")
                try:
                    fallback_response = self.ec2.describe_images(
                        Owners=['amazon'],
                        Filters=[
                            {'Name': 'state', 'Values': ['available']},
                            {'Name': 'image-type', 'Values': ['machine']},
                            {'Name': 'architecture', 'Values': ['x86_64']}
                        ],
                        MaxResults=10
                    )
                    
                    for image in fallback_response.get('Images', []):
                        # Determine OS based on name
                        name = image.get('Name', '').lower()
                        if 'amzn' in name or 'amazon' in name:
                            os_name = 'Amazon Linux'
                            os_family = 'Linux'
                        elif 'ubuntu' in name:
                            os_name = 'Ubuntu'
                            os_family = 'Linux'
                        elif 'windows' in name:
                            os_name = 'Windows'
                            os_family = 'Windows'
                        else:
                            os_name = 'Linux'
                            os_family = 'Linux'
                        
                        images.append({
                            'ImageId': image['ImageId'],
                            'Name': image.get('Name', 'N/A'),
                            'Description': image.get('Description', 'N/A')[:100],
                            'CreationDate': image['CreationDate'],
                            'State': image['State'],
                            'Architecture': image['Architecture'],
                            'PlatformDetails': image.get('PlatformDetails', 'Linux/UNIX'),
                            'UsageOperation': image.get('UsageOperation', 'N/A'),
                            'OwnerId': image['OwnerId'],
                            'OS': os_name,
                            'OSFamily': os_family
                        })
                except Exception as e:
                    print(f"[DEBUG] Fallback images not found: {e}")
            
            # Sort by creation date (newest first)
            images.sort(key=lambda x: x['CreationDate'], reverse=True)
            
            print(f"[DEBUG] Returning {len(images)} categorized EC2 images")
            return images
            
        except ClientError as e:
            await self.handle_aws_error(e)

    async def get_instance_types(self) -> List[Dict]:
        """Get available EC2 instance types for dropdown selection"""
        try:
            print(f"[DEBUG] Getting EC2 instance types")
            
            # Common instance types organized by category
            instance_types = [
                # General Purpose
                {'type': 't2.micro', 'name': 't2.micro', 'vcpus': 1, 'memory': 1, 'category': 'General Purpose', 'description': '1 vCPU, 1 GiB RAM - Free tier eligible'},
                {'type': 't2.small', 'name': 't2.small', 'vcpus': 1, 'memory': 2, 'category': 'General Purpose', 'description': '1 vCPU, 2 GiB RAM'},
                {'type': 't2.medium', 'name': 't2.medium', 'vcpus': 2, 'memory': 4, 'category': 'General Purpose', 'description': '2 vCPUs, 4 GiB RAM'},
                {'type': 't2.large', 'name': 't2.large', 'vcpus': 2, 'memory': 8, 'category': 'General Purpose', 'description': '2 vCPUs, 8 GiB RAM'},
                {'type': 't3.micro', 'name': 't3.micro', 'vcpus': 2, 'memory': 1, 'category': 'General Purpose', 'description': '2 vCPUs, 1 GiB RAM - Burstable'},
                {'type': 't3.small', 'name': 't3.small', 'vcpus': 2, 'memory': 2, 'category': 'General Purpose', 'description': '2 vCPUs, 2 GiB RAM - Burstable'},
                {'type': 't3.medium', 'name': 't3.medium', 'vcpus': 2, 'memory': 4, 'category': 'General Purpose', 'description': '2 vCPUs, 4 GiB RAM - Burstable'},
                {'type': 't3.large', 'name': 't3.large', 'vcpus': 2, 'memory': 8, 'category': 'General Purpose', 'description': '2 vCPUs, 8 GiB RAM - Burstable'},
                
                # Compute Optimized
                {'type': 'c5.large', 'name': 'c5.large', 'vcpus': 2, 'memory': 4, 'category': 'Compute Optimized', 'description': '2 vCPUs, 4 GiB RAM - High performance'},
                {'type': 'c5.xlarge', 'name': 'c5.xlarge', 'vcpus': 4, 'memory': 8, 'category': 'Compute Optimized', 'description': '4 vCPUs, 8 GiB RAM - High performance'},
                {'type': 'c5.2xlarge', 'name': 'c5.2xlarge', 'vcpus': 8, 'memory': 16, 'category': 'Compute Optimized', 'description': '8 vCPUs, 16 GiB RAM - High performance'},
                
                # Memory Optimized
                {'type': 'r5.large', 'name': 'r5.large', 'vcpus': 2, 'memory': 16, 'category': 'Memory Optimized', 'description': '2 vCPUs, 16 GiB RAM - Memory intensive'},
                {'type': 'r5.xlarge', 'name': 'r5.xlarge', 'vcpus': 4, 'memory': 32, 'category': 'Memory Optimized', 'description': '4 vCPUs, 32 GiB RAM - Memory intensive'},
                {'type': 'r5.2xlarge', 'name': 'r5.2xlarge', 'vcpus': 8, 'memory': 64, 'category': 'Memory Optimized', 'description': '8 vCPUs, 64 GiB RAM - Memory intensive'},
                
                # Storage Optimized
                {'type': 'i3.large', 'name': 'i3.large', 'vcpus': 2, 'memory': 15.25, 'category': 'Storage Optimized', 'description': '2 vCPUs, 15.25 GiB RAM - High IOPS SSD'},
                {'type': 'i3.xlarge', 'name': 'i3.xlarge', 'vcpus': 4, 'memory': 30.5, 'category': 'Storage Optimized', 'description': '4 vCPUs, 30.5 GiB RAM - High IOPS SSD'},
            ]
            
            print(f"[DEBUG] Returning {len(instance_types)} instance types")
            return instance_types
            
        except Exception as e:
            print(f"[DEBUG] Error getting instance types: {str(e)}")
            # Return basic instance types as fallback
            return [
                {'type': 't2.micro', 'name': 't2.micro', 'vcpus': 1, 'memory': 1, 'category': 'General Purpose', 'description': '1 vCPU, 1 GiB RAM - Free tier eligible'},
                {'type': 't2.small', 'name': 't2.small', 'vcpus': 1, 'memory': 2, 'category': 'General Purpose', 'description': '1 vCPU, 2 GiB RAM'},
                {'type': 't2.medium', 'name': 't2.medium', 'vcpus': 2, 'memory': 4, 'category': 'General Purpose', 'description': '2 vCPUs, 4 GiB RAM'},
            ]

    async def get_rds_instance_classes(self) -> List[Dict]:
        """Get available RDS instance classes for dropdown selection"""
        try:
            print(f"[DEBUG] Getting RDS instance classes")
            
            # Common RDS instance classes organized by category
            instance_classes = [
                # General Purpose - T3
                {'instance_class': 'db.t3.micro', 'name': 'db.t3.micro', 'vcpus': 2, 'memory': 1, 'category': 'General Purpose', 'description': '2 vCPUs, 1 GiB RAM - Burstable performance'},
                {'instance_class': 'db.t3.small', 'name': 'db.t3.small', 'vcpus': 2, 'memory': 2, 'category': 'General Purpose', 'description': '2 vCPUs, 2 GiB RAM - Burstable performance'},
                {'instance_class': 'db.t3.medium', 'name': 'db.t3.medium', 'vcpus': 2, 'memory': 4, 'category': 'General Purpose', 'description': '2 vCPUs, 4 GiB RAM - Burstable performance'},
                {'instance_class': 'db.t3.large', 'name': 'db.t3.large', 'vcpus': 2, 'memory': 8, 'category': 'General Purpose', 'description': '2 vCPUs, 8 GiB RAM - Burstable performance'},
                
                # General Purpose - T2
                {'instance_class': 'db.t2.micro', 'name': 'db.t2.micro', 'vcpus': 1, 'memory': 1, 'category': 'General Purpose', 'description': '1 vCPU, 1 GiB RAM - Free tier eligible'},
                {'instance_class': 'db.t2.small', 'name': 'db.t2.small', 'vcpus': 1, 'memory': 2, 'category': 'General Purpose', 'description': '1 vCPU, 2 GiB RAM'},
                {'instance_class': 'db.t2.medium', 'name': 'db.t2.medium', 'vcpus': 2, 'memory': 4, 'category': 'General Purpose', 'description': '2 vCPUs, 4 GiB RAM'},
                {'instance_class': 'db.t2.large', 'name': 'db.t2.large', 'vcpus': 2, 'memory': 8, 'category': 'General Purpose', 'description': '2 vCPUs, 8 GiB RAM'},
                
                # Memory Optimized
                {'instance_class': 'db.r5.large', 'name': 'db.r5.large', 'vcpus': 2, 'memory': 16, 'category': 'Memory Optimized', 'description': '2 vCPUs, 16 GiB RAM - Memory intensive'},
                {'instance_class': 'db.r5.xlarge', 'name': 'db.r5.xlarge', 'vcpus': 4, 'memory': 32, 'category': 'Memory Optimized', 'description': '4 vCPUs, 32 GiB RAM - Memory intensive'},
                {'instance_class': 'db.r5.2xlarge', 'name': 'db.r5.2xlarge', 'vcpus': 8, 'memory': 64, 'category': 'Memory Optimized', 'description': '8 vCPUs, 64 GiB RAM - Memory intensive'},
                
                # Compute Optimized
                {'instance_class': 'db.c5.large', 'name': 'db.c5.large', 'vcpus': 2, 'memory': 4, 'category': 'Compute Optimized', 'description': '2 vCPUs, 4 GiB RAM - High performance'},
                {'instance_class': 'db.c5.xlarge', 'name': 'db.c5.xlarge', 'vcpus': 4, 'memory': 8, 'category': 'Compute Optimized', 'description': '4 vCPUs, 8 GiB RAM - High performance'},
                {'instance_class': 'db.c5.2xlarge', 'name': 'db.c5.2xlarge', 'vcpus': 8, 'memory': 16, 'category': 'Compute Optimized', 'description': '8 vCPUs, 16 GiB RAM - High performance'},
            ]
            
            print(f"[DEBUG] Returning {len(instance_classes)} RDS instance classes")
            return instance_classes
            
        except Exception as e:
            print(f"[DEBUG] Error getting RDS instance classes: {str(e)}")
            # Return basic instance classes as fallback
            return [
                {'instance_class': 'db.t2.micro', 'name': 'db.t2.micro', 'vcpus': 1, 'memory': 1, 'category': 'General Purpose', 'description': '1 vCPU, 1 GiB RAM - Free tier eligible'},
                {'instance_class': 'db.t2.small', 'name': 'db.t2.small', 'vcpus': 1, 'memory': 2, 'category': 'General Purpose', 'description': '1 vCPU, 2 GiB RAM'},
                {'instance_class': 'db.t3.medium', 'name': 'db.t3.medium', 'vcpus': 2, 'memory': 4, 'category': 'General Purpose', 'description': '2 vCPUs, 4 GiB RAM - Burstable performance'},
            ]

    async def get_rds_engines(self) -> List[Dict]:
        """Get available RDS database engines for dropdown selection"""
        try:
            print(f"[DEBUG] Getting RDS database engines")
            
            # Common RDS database engines
            engines = [
                {'engine': 'mysql', 'name': 'MySQL', 'version': '8.0', 'description': 'MySQL 8.0 - Popular open-source database'},
                {'engine': 'postgres', 'name': 'PostgreSQL', 'version': '15.4', 'description': 'PostgreSQL 15.4 - Advanced open-source database'},
                {'engine': 'mariadb', 'name': 'MariaDB', 'version': '10.11', 'description': 'MariaDB 10.11 - MySQL-compatible database'},
                {'engine': 'oracle-ee', 'name': 'Oracle Enterprise', 'version': '19.0.0.0', 'description': 'Oracle Database 19c Enterprise Edition'},
                {'engine': 'oracle-se2', 'name': 'Oracle Standard', 'version': '19.0.0.0', 'description': 'Oracle Database 19c Standard Edition Two'},
                {'engine': 'sqlserver-ex', 'name': 'SQL Server Express', 'version': '15.00.4236.7', 'description': 'SQL Server 2019 Express Edition'},
                {'engine': 'sqlserver-web', 'name': 'SQL Server Web', 'version': '15.00.4236.7', 'description': 'SQL Server 2019 Web Edition'},
                {'engine': 'sqlserver-se', 'name': 'SQL Server Standard', 'version': '15.00.4236.7', 'description': 'SQL Server 2019 Standard Edition'},
                {'engine': 'sqlserver-ee', 'name': 'SQL Server Enterprise', 'version': '15.00.4236.7', 'description': 'SQL Server 2019 Enterprise Edition'},
            ]
            
            print(f"[DEBUG] Returning {len(engines)} RDS database engines")
            return engines
            
        except Exception as e:
            print(f"[DEBUG] Error getting RDS database engines: {str(e)}")
            # Return basic engines as fallback
            return [
                {'engine': 'mysql', 'name': 'MySQL', 'version': '8.0', 'description': 'MySQL 8.0 - Popular open-source database'},
                {'engine': 'postgres', 'name': 'PostgreSQL', 'version': '15.4', 'description': 'PostgreSQL 15.4 - Advanced open-source database'},
                {'engine': 'mariadb', 'name': 'MariaDB', 'version': '10.11', 'description': 'MariaDB 10.11 - MySQL-compatible database'},
            ]

    async def create_s3_bucket(self, bucket_name: str, region: Optional[str] = None):
        try:
            print(f"[DEBUG] Creating S3 bucket: {bucket_name} in region: {region}")
            
            if region and region != 'us-east-1':
                # For regions other than us-east-1, LocationConstraint is required
                response = self.s3.create_bucket(
                    Bucket=bucket_name,
                    CreateBucketConfiguration={'LocationConstraint': region}
                )
            else:
                response = self.s3.create_bucket(Bucket=bucket_name)
            
            print(f"[DEBUG] Successfully created bucket: {bucket_name}")
            return response
            
        except ClientError as e:
            print(f"[DEBUG] Error creating bucket: {e}")
            await self.handle_aws_error(e)

    async def create_rds_database(self, db_instance_identifier: str, db_instance_class: str, engine: str, master_username: str, master_user_password: str, allocated_storage: int):
        try:
            # Validate and fix common parameter issues
            if db_instance_class == "db.t2.micro":
                # t2.micro is not supported for most engines, use t3.micro instead
                db_instance_class = "db.t3.micro"
                print(f"[DEBUG] Changed instance class from db.t2.micro to db.t3.micro for compatibility")

            # Ensure minimum storage requirements
            if allocated_storage < 20:
                allocated_storage = 20
                print(f"[DEBUG] Increased storage to minimum 20GB")

            # Validate engine-specific requirements
            if engine.lower() == "mysql" and db_instance_class.startswith("db.t2"):
                db_instance_class = "db.t3.micro"
                print(f"[DEBUG] Changed MySQL instance class to db.t3.micro (t2 not supported)")

            # Build parameters dynamically to avoid None values
            params = {
                'DBInstanceIdentifier': db_instance_identifier,
                'DBInstanceClass': db_instance_class,
                'Engine': engine,
                'MasterUsername': master_username,
                'MasterUserPassword': master_user_password,
                'AllocatedStorage': allocated_storage,
            }

            # Only add optional parameters if they have valid values
            # For basic RDS creation, we'll let AWS use defaults for VPC settings

            response = self.rds.create_db_instance(**params)
            return response['DBInstance']
        except ClientError as e:
            await self.handle_aws_error(e)

    async def upload_file_to_s3(self, bucket_name: str, object_name: str, file_content: bytes):
        try:
            response = self.s3.put_object(
                Bucket=bucket_name,
                Key=object_name,
                Body=file_content
            )
            return response
        except ClientError as e:
            await self.handle_aws_error(e)

    async def put_bucket_policy(self, bucket_name: str, policy: str):
        try:
            response = self.s3.put_bucket_policy(
                Bucket=bucket_name,
                Policy=policy
            )
            return response
        except ClientError as e:
            await self.handle_aws_error(e)

    async def delete_s3_object(self, bucket_name: str, object_name: str):
        try:
            response = self.s3.delete_object(
                Bucket=bucket_name,
                Key=object_name
            )
            return response
        except ClientError as e:
            await self.handle_aws_error(e)
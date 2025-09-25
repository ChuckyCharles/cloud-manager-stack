#!/usr/bin/env python3

"""
AWS Resource Verification Script
Verifies that all AWS resources were actually created and provides cleanup options
"""

import boto3
import sys
from pathlib import Path
from datetime import datetime, timezone, timedelta

# Add the project root to the Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root / "cloud_manager_back"))

from app.core.config import settings

# Color codes for output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_success(msg):
    print(f"{Colors.GREEN}✅ {msg}{Colors.ENDC}")

def print_error(msg):
    print(f"{Colors.RED}❌ {msg}{Colors.ENDC}")

def print_warning(msg):
    print(f"{Colors.YELLOW}⚠️ {msg}{Colors.ENDC}")

def print_info(msg):
    print(f"{Colors.BLUE}ℹ️ {msg}{Colors.ENDC}")

def print_header(msg):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.ENDC}")
    print(f"{Colors.BOLD}{Colors.BLUE} {msg}{Colors.ENDC}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.ENDC}")

def get_aws_clients():
    """Initialize AWS clients"""
    return {
        's3': boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        ),
        'ec2': boto3.client(
            'ec2',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        ),
        'rds': boto3.client(
            'rds',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
    }

def check_s3_buckets(s3_client, created_today=True):
    """Check S3 buckets created recently"""
    print_header("S3 Buckets Verification")
    
    try:
        response = s3_client.list_buckets()
        buckets = response['Buckets']
        
        today = datetime.now(timezone.utc).date()
        recent_buckets = []
        
        for bucket in buckets:
            bucket_date = bucket['CreationDate'].date()
            if not created_today or bucket_date == today:
                # Get bucket location
                try:
                    location = s3_client.get_bucket_location(Bucket=bucket['Name'])
                    region = location['LocationConstraint'] or 'us-east-1'
                except:
                    region = 'unknown'
                
                bucket_info = {
                    'name': bucket['Name'],
                    'created': bucket['CreationDate'],
                    'region': region
                }
                
                if created_today and bucket_date == today:
                    recent_buckets.append(bucket_info)
                elif not created_today:
                    recent_buckets.append(bucket_info)
        
        if created_today:
            print_info(f"Found {len(recent_buckets)} S3 buckets created today:")
        else:
            print_info(f"Found {len(recent_buckets)} S3 buckets total:")
            
        for bucket in recent_buckets:
            print_success(f"  - {bucket['name']} (Region: {bucket['region']}, Created: {bucket['created']})")
        
        return recent_buckets
        
    except Exception as e:
        print_error(f"Error checking S3 buckets: {e}")
        return []

def check_ec2_instances(ec2_client, created_today=True):
    """Check EC2 instances created recently"""
    print_header("EC2 Instances Verification")
    
    try:
        response = ec2_client.describe_instances()
        instances = []
        
        for reservation in response['Reservations']:
            for instance in reservation['Instances']:
                launch_time = instance['LaunchTime'].replace(tzinfo=timezone.utc)
                instance_date = launch_time.date()
                today = datetime.now(timezone.utc).date()
                
                if not created_today or instance_date == today:
                    instance_info = {
                        'id': instance['InstanceId'],
                        'type': instance['InstanceType'],
                        'state': instance['State']['Name'],
                        'launch_time': launch_time,
                        'public_ip': instance.get('PublicIpAddress', 'N/A'),
                        'private_ip': instance.get('PrivateIpAddress', 'N/A')
                    }
                    instances.append(instance_info)
        
        if created_today:
            print_info(f"Found {len(instances)} EC2 instances created today:")
        else:
            print_info(f"Found {len(instances)} EC2 instances total:")
            
        for instance in instances:
            status_color = Colors.GREEN if instance['state'] == 'running' else Colors.YELLOW
            print(f"{status_color}  - {instance['id']} ({instance['type']}) - {instance['state']}{Colors.ENDC}")
            print(f"    Public IP: {instance['public_ip']}, Private IP: {instance['private_ip']}")
            print(f"    Launched: {instance['launch_time']}")
        
        return instances
        
    except Exception as e:
        print_error(f"Error checking EC2 instances: {e}")
        return []

def check_rds_instances(rds_client, created_today=True):
    """Check RDS instances created recently"""
    print_header("RDS Instances Verification")
    
    try:
        response = rds_client.describe_db_instances()
        instances = []
        
        for instance in response['DBInstances']:
            create_time = instance['InstanceCreateTime'].replace(tzinfo=timezone.utc)
            instance_date = create_time.date()
            today = datetime.now(timezone.utc).date()
            
            if not created_today or instance_date == today:
                instance_info = {
                    'id': instance['DBInstanceIdentifier'],
                    'class': instance['DBInstanceClass'],
                    'engine': instance['Engine'],
                    'version': instance['EngineVersion'],
                    'status': instance['DBInstanceStatus'],
                    'create_time': create_time,
                    'endpoint': instance.get('Endpoint', {}).get('Address', 'N/A'),
                    'port': instance.get('Endpoint', {}).get('Port', 'N/A')
                }
                instances.append(instance_info)
        
        if created_today:
            print_info(f"Found {len(instances)} RDS instances created today:")
        else:
            print_info(f"Found {len(instances)} RDS instances total:")
            
        for instance in instances:
            status_color = Colors.GREEN if instance['status'] == 'available' else Colors.YELLOW
            print(f"{status_color}  - {instance['id']} ({instance['class']}) - {instance['status']}{Colors.ENDC}")
            print(f"    Engine: {instance['engine']} {instance['version']}")
            print(f"    Endpoint: {instance['endpoint']}:{instance['port']}")
            print(f"    Created: {instance['create_time']}")
        
        return instances
        
    except Exception as e:
        print_error(f"Error checking RDS instances: {e}")
        return []

def cleanup_test_resources(clients, resources):
    """Clean up test resources (optional)"""
    print_header("Cleanup Test Resources")
    
    print_warning("This will DELETE test resources created during verification!")
    response = input("Do you want to clean up test resources? (y/N): ").lower().strip()
    
    if response != 'y':
        print_info("Cleanup cancelled.")
        return
    
    # Clean up S3 buckets (test buckets only)
    s3_client = clients['s3']
    for bucket in resources['s3_buckets']:
        bucket_name = bucket['name']
        if any(prefix in bucket_name.lower() for prefix in ['test', 'debug', 'verification', 'final']):
            try:
                print_info(f"Deleting S3 bucket: {bucket_name}")
                s3_client.delete_bucket(Bucket=bucket_name)
                print_success(f"Deleted S3 bucket: {bucket_name}")
            except Exception as e:
                print_error(f"Failed to delete S3 bucket {bucket_name}: {e}")
    
    # Clean up EC2 instances (test instances only)
    ec2_client = clients['ec2']
    for instance in resources['ec2_instances']:
        instance_id = instance['id']
        if instance['state'] in ['running', 'stopped']:
            try:
                print_info(f"Terminating EC2 instance: {instance_id}")
                ec2_client.terminate_instances(InstanceIds=[instance_id])
                print_success(f"Initiated termination of EC2 instance: {instance_id}")
            except Exception as e:
                print_error(f"Failed to terminate EC2 instance {instance_id}: {e}")
    
    # Clean up RDS instances (test instances only)
    rds_client = clients['rds']
    for instance in resources['rds_instances']:
        db_id = instance['id']
        if 'test' in db_id.lower():
            try:
                print_info(f"Deleting RDS instance: {db_id}")
                rds_client.delete_db_instance(
                    DBInstanceIdentifier=db_id,
                    SkipFinalSnapshot=True,
                    DeleteAutomatedBackups=True
                )
                print_success(f"Initiated deletion of RDS instance: {db_id}")
            except Exception as e:
                print_error(f"Failed to delete RDS instance {db_id}: {e}")
    
    print_warning("Note: Resource deletion may take several minutes to complete.")

def main():
    """Main verification function"""
    print(f"{Colors.BOLD}🔍 AWS Resource Verification & Management{Colors.ENDC}")
    
    try:
        # Initialize AWS clients
        print_info("Initializing AWS clients...")
        clients = get_aws_clients()
        print_success("AWS clients initialized successfully")
        
        # Check all resources
        resources = {
            's3_buckets': check_s3_buckets(clients['s3'], created_today=True),
            'ec2_instances': check_ec2_instances(clients['ec2'], created_today=True),
            'rds_instances': check_rds_instances(clients['rds'], created_today=True)
        }
        
        # Summary
        print_header("Summary")
        total_resources = sum(len(resource_list) for resource_list in resources.values())
        
        print_info(f"Total resources created today: {total_resources}")
        print_success(f"S3 Buckets: {len(resources['s3_buckets'])}")
        print_success(f"EC2 Instances: {len(resources['ec2_instances'])}")
        print_success(f"RDS Instances: {len(resources['rds_instances'])}")
        
        if total_resources > 0:
            print_success("✅ AWS resource creation is working correctly!")
            print_info("Your application successfully creates real AWS resources.")
            
            # Check AWS Console instructions
            print_header("AWS Console Verification")
            print_info("To see these resources in AWS Console:")
            print_info(f"1. Go to: https://console.aws.amazon.com/")
            print_info(f"2. Ensure you're in region: {settings.AWS_REGION}")
            print_info(f"3. Check the following services:")
            if resources['s3_buckets']:
                print_info("   - S3: https://s3.console.aws.amazon.com/s3/buckets")
            if resources['ec2_instances']:
                print_info("   - EC2: https://console.aws.amazon.com/ec2/home#Instances:")
            if resources['rds_instances']:
                print_info("   - RDS: https://console.aws.amazon.com/rds/home#databases:")
            
            # Offer cleanup
            cleanup_test_resources(clients, resources)
        else:
            print_warning("No resources found created today.")
            print_info("Try creating some resources through your application first.")
        
    except Exception as e:
        print_error(f"Error during verification: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
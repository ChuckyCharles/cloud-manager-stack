#!/usr/bin/env python3

"""
AWS Debug Script - Comprehensive AWS credential and API testing
"""

import os
import sys
import json
import boto3
from pathlib import Path
from botocore.exceptions import ClientError, NoCredentialsError, PartialCredentialsError

# Add the project root to the Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root / "cloud_manager_back"))

# Color codes for output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_success(msg):
    print(f"{Colors.GREEN}✓ {msg}{Colors.ENDC}")

def print_error(msg):
    print(f"{Colors.RED}✗ {msg}{Colors.ENDC}")

def print_warning(msg):
    print(f"{Colors.YELLOW}⚠ {msg}{Colors.ENDC}")

def print_info(msg):
    print(f"{Colors.BLUE}ℹ {msg}{Colors.ENDC}")

def print_header(msg):
    print(f"\n{Colors.BOLD}{Colors.BLUE}=== {msg} ==={Colors.ENDC}")

def validate_aws_credentials_format(access_key, secret_key):
    """Validate AWS credential format"""
    print_header("AWS Credential Format Validation")
    
    valid = True
    
    if not access_key or access_key == "your-aws-access-key-id-here":
        print_error("AWS_ACCESS_KEY_ID is not set or using placeholder value")
        valid = False
    elif len(access_key) != 20:
        print_error(f"AWS_ACCESS_KEY_ID has invalid length: {len(access_key)} (should be 20)")
        print_warning(f"Your key: {access_key}")
        valid = False
    elif not access_key.startswith(('AKIA', 'ASIA')):
        print_error(f"AWS_ACCESS_KEY_ID has invalid format (should start with AKIA or ASIA)")
        print_warning(f"Your key starts with: {access_key[:4]}")
        valid = False
    else:
        print_success(f"AWS_ACCESS_KEY_ID format looks correct: {access_key[:4]}...{access_key[-4:]}")
    
    if not secret_key or secret_key == "your-aws-secret-access-key-here":
        print_error("AWS_SECRET_ACCESS_KEY is not set or using placeholder value")
        valid = False
    elif len(secret_key) != 40:
        print_error(f"AWS_SECRET_ACCESS_KEY has invalid length: {len(secret_key)} (should be 40)")
        print_warning(f"Your key length: {len(secret_key)}")
        valid = False
    else:
        print_success(f"AWS_SECRET_ACCESS_KEY length is correct (40 characters)")
    
    return valid

def test_aws_sts():
    """Test AWS credentials with STS"""
    print_header("AWS STS (Security Token Service) Test")
    
    try:
        from app.core.config import settings
        
        # Test credentials format first
        if not validate_aws_credentials_format(settings.AWS_ACCESS_KEY_ID, settings.AWS_SECRET_ACCESS_KEY):
            print_error("Credential format validation failed - skipping STS test")
            return False
        
        # Create STS client
        sts_client = boto3.client(
            'sts',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        
        # Test credentials
        identity = sts_client.get_caller_identity()
        
        print_success("AWS credentials are valid!")
        print_info(f"Account ID: {identity.get('Account')}")
        print_info(f"User ARN: {identity.get('Arn')}")
        print_info(f"User ID: {identity.get('UserId')}")
        
        return True
        
    except NoCredentialsError:
        print_error("No AWS credentials found")
        return False
    except PartialCredentialsError:
        print_error("Partial AWS credentials found (missing access key or secret key)")
        return False
    except ClientError as e:
        error_code = e.response['Error']['Code']
        error_message = e.response['Error']['Message']
        
        if error_code == 'InvalidUserID.NotFound':
            print_error("AWS credentials are invalid - user not found")
        elif error_code == 'SignatureDoesNotMatch':
            print_error("AWS secret access key is incorrect")
        elif error_code == 'InvalidAccessKeyId':
            print_error("AWS access key ID is invalid")
        elif error_code == 'TokenRefreshRequired':
            print_error("AWS credentials have expired")
        else:
            print_error(f"AWS API Error: {error_code} - {error_message}")
        
        return False
    except Exception as e:
        print_error(f"Unexpected error testing AWS credentials: {str(e)}")
        return False

def test_aws_s3():
    """Test S3 operations"""
    print_header("AWS S3 Test")
    
    try:
        from app.core.config import settings
        
        # Create S3 client
        s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        
        # Test list buckets
        response = s3_client.list_buckets()
        buckets = response.get('Buckets', [])
        
        print_success(f"Successfully listed S3 buckets: {len(buckets)} found")
        for bucket in buckets[:5]:  # Show first 5 buckets
            print_info(f"  - {bucket['Name']} (Created: {bucket['CreationDate']})")
        
        if len(buckets) > 5:
            print_info(f"  ... and {len(buckets) - 5} more buckets")
        
        return True
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        error_message = e.response['Error']['Message']
        
        if error_code == 'AccessDenied':
            print_error("Access denied to S3 - check IAM permissions")
            print_info("Required S3 permissions: s3:ListAllMyBuckets")
        else:
            print_error(f"S3 API Error: {error_code} - {error_message}")
        
        return False
    except Exception as e:
        print_error(f"Unexpected error testing S3: {str(e)}")
        return False

def test_aws_ec2():
    """Test EC2 operations"""
    print_header("AWS EC2 Test")
    
    try:
        from app.core.config import settings
        
        # Create EC2 client
        ec2_client = boto3.client(
            'ec2',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        
        # Test describe instances
        response = ec2_client.describe_instances()
        instance_count = 0
        for reservation in response.get('Reservations', []):
            instance_count += len(reservation.get('Instances', []))
        
        print_success(f"Successfully accessed EC2: {instance_count} instances found")
        
        # Test describe VPCs
        vpc_response = ec2_client.describe_vpcs()
        vpc_count = len(vpc_response.get('Vpcs', []))
        print_success(f"Successfully accessed VPC: {vpc_count} VPCs found")
        
        return True
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        error_message = e.response['Error']['Message']
        
        if error_code == 'UnauthorizedOperation':
            print_error("Access denied to EC2 - check IAM permissions")
            print_info("Required EC2 permissions: ec2:DescribeInstances, ec2:DescribeVpcs")
        else:
            print_error(f"EC2 API Error: {error_code} - {error_message}")
        
        return False
    except Exception as e:
        print_error(f"Unexpected error testing EC2: {str(e)}")
        return False

def test_create_s3_bucket():
    """Test creating an S3 bucket"""
    print_header("AWS S3 Bucket Creation Test")
    
    try:
        from app.core.config import settings
        import time
        
        # Create S3 client
        s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        
        # Create a unique bucket name
        bucket_name = f"test-bucket-{int(time.time())}"
        print_info(f"Attempting to create bucket: {bucket_name}")
        
        # Create bucket
        if settings.AWS_REGION == 'us-east-1':
            # us-east-1 doesn't need LocationConstraint
            response = s3_client.create_bucket(Bucket=bucket_name)
        else:
            # Other regions need LocationConstraint
            response = s3_client.create_bucket(
                Bucket=bucket_name,
                CreateBucketConfiguration={'LocationConstraint': settings.AWS_REGION}
            )
        
        print_success(f"Successfully created S3 bucket: {bucket_name}")
        print_info(f"Bucket location: {response.get('Location', 'N/A')}")
        
        # Verify bucket exists
        buckets_response = s3_client.list_buckets()
        bucket_names = [b['Name'] for b in buckets_response.get('Buckets', [])]
        
        if bucket_name in bucket_names:
            print_success(f"Verified: Bucket {bucket_name} appears in bucket list")
            
            # Clean up - delete the test bucket
            try:
                s3_client.delete_bucket(Bucket=bucket_name)
                print_success(f"Cleaned up: Deleted test bucket {bucket_name}")
            except Exception as cleanup_error:
                print_warning(f"Could not delete test bucket: {cleanup_error}")
        else:
            print_warning(f"Bucket {bucket_name} not found in bucket list (may take time to appear)")
        
        return True
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        error_message = e.response['Error']['Message']
        
        if error_code == 'BucketAlreadyExists':
            print_error(f"Bucket name already exists globally: {bucket_name}")
        elif error_code == 'BucketAlreadyOwnedByYou':
            print_warning(f"Bucket already owned by you: {bucket_name}")
        elif error_code == 'AccessDenied':
            print_error("Access denied for S3 bucket creation - check IAM permissions")
            print_info("Required S3 permissions: s3:CreateBucket, s3:DeleteBucket")
        else:
            print_error(f"S3 Bucket Creation Error: {error_code} - {error_message}")
        
        return False
    except Exception as e:
        print_error(f"Unexpected error creating S3 bucket: {str(e)}")
        return False

def check_iam_permissions():
    """Check IAM permissions"""
    print_header("IAM Permissions Check")
    
    try:
        from app.core.config import settings
        
        # Create IAM client
        iam_client = boto3.client(
            'iam',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        
        # Try to get user information
        try:
            user_response = iam_client.get_user()
            user_name = user_response['User']['UserName']
            print_success(f"Current IAM user: {user_name}")
            
            # Try to list attached user policies
            policies_response = iam_client.list_attached_user_policies(UserName=user_name)
            policies = policies_response.get('AttachedPolicies', [])
            
            if policies:
                print_success("Attached policies:")
                for policy in policies:
                    print_info(f"  - {policy['PolicyName']} (ARN: {policy['PolicyArn']})")
            else:
                print_warning("No attached policies found (might have inline policies or group policies)")
            
        except ClientError as user_error:
            if user_error.response['Error']['Code'] == 'AccessDenied':
                print_warning("Cannot access IAM user information (this is common and OK)")
            else:
                print_error(f"IAM Error: {user_error.response['Error']['Code']}")
        
        return True
        
    except Exception as e:
        print_error(f"Error checking IAM permissions: {str(e)}")
        return False

def print_credential_help():
    """Print help for getting AWS credentials"""
    print_header("How to Get Valid AWS Credentials")
    
    print_info("Your current credentials appear to be invalid. Here's how to get real ones:")
    print()
    print("🔐 Method 1: AWS Console (Recommended)")
    print("1. Go to AWS Console: https://console.aws.amazon.com/")
    print("2. Navigate to IAM → Users")
    print("3. Select your user (or create a new user)")
    print("4. Go to 'Security credentials' tab")
    print("5. Click 'Create access key'")
    print("6. Choose 'Command Line Interface (CLI)'")
    print("7. Copy the Access Key ID and Secret Access Key")
    print()
    print("🔐 Method 2: AWS CLI")
    print("1. Install AWS CLI: sudo apt-get install awscli")
    print("2. Run: aws configure")
    print("3. Enter your credentials when prompted")
    print("4. Test with: aws sts get-caller-identity")
    print()
    print("📋 Required IAM Permissions:")
    print("Your AWS user needs these permissions:")
    print("- S3: ListAllMyBuckets, CreateBucket, DeleteBucket, GetBucketLocation")
    print("- EC2: DescribeInstances, DescribeVpcs, RunInstances, DescribeImages")
    print("- STS: GetCallerIdentity (usually included by default)")
    print()
    print("💡 Quick Test:")
    print("After getting credentials, test them with:")
    print("aws sts get-caller-identity")
    print()

def main():
    """Main debug function"""
    print(f"{Colors.BOLD}🔍 AWS Debug & Troubleshooting Suite{Colors.ENDC}")
    print("=" * 60)
    
    # Load configuration
    try:
        from app.core.config import settings
        print_success("Successfully loaded application configuration")
    except Exception as e:
        print_error(f"Failed to load configuration: {str(e)}")
        return False
    
    # Run tests
    tests = []
    
    # Test 1: STS (credential validation)
    sts_result = test_aws_sts()
    tests.append(("AWS Credential Validation", sts_result))
    
    if sts_result:
        # Only run other tests if credentials are valid
        s3_result = test_aws_s3()
        tests.append(("AWS S3 Access", s3_result))
        
        ec2_result = test_aws_ec2()
        tests.append(("AWS EC2 Access", ec2_result))
        
        bucket_create_result = test_create_s3_bucket()
        tests.append(("S3 Bucket Creation", bucket_create_result))
        
        check_iam_permissions()
    else:
        print_warning("Skipping other AWS tests due to invalid credentials")
        print_credential_help()
    
    # Print summary
    print_header("Debug Summary")
    passed = sum(1 for _, result in tests if result)
    total = len(tests)
    
    for test_name, result in tests:
        if result:
            print_success(f"{test_name}")
        else:
            print_error(f"{test_name}")
    
    print(f"\n{Colors.BOLD}Results: {passed}/{total} tests passed{Colors.ENDC}")
    
    if passed == total:
        print_success("🎉 All AWS tests passed! Your configuration is working.")
    elif passed == 0:
        print_error("❌ All tests failed. Please fix your AWS credentials first.")
    else:
        print_warning("⚠️ Some tests failed. Check the issues above.")
    
    return passed > 0

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
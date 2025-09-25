#!/usr/bin/env python3

"""Simple AWS credential test"""

import os
import boto3
from botocore.exceptions import ClientError

# Load environment variables
from pathlib import Path
env_file = Path(__file__).parent / ".env"

if env_file.exists():
    with open(env_file) as f:
        for line in f:
            if line.strip() and not line.startswith('#'):
                key, value = line.strip().split('=', 1)
                os.environ[key] = value

# Get credentials from environment
access_key = os.getenv('AWS_ACCESS_KEY_ID')
secret_key = os.getenv('AWS_SECRET_ACCESS_KEY')
region = os.getenv('AWS_REGION', 'us-east-1')

print("🔍 Simple AWS Credentials Test")
print("=" * 40)
print(f"Access Key ID: {access_key[:10] + '...' if access_key and len(access_key) > 10 else 'NOT SET'}")
print(f"Secret Key: {'SET' if secret_key else 'NOT SET'} ({len(secret_key) if secret_key else 0} chars)")
print(f"Region: {region}")
print()

# Check credential format
if not access_key or len(access_key) != 20:
    print("❌ AWS_ACCESS_KEY_ID should be 20 characters long")
    print(f"   Your key: '{access_key}' ({len(access_key) if access_key else 0} chars)")
    
if not secret_key or len(secret_key) != 40:
    print("❌ AWS_SECRET_ACCESS_KEY should be 40 characters long")
    print(f"   Your key: {len(secret_key) if secret_key else 0} characters")

if not access_key or not secret_key:
    print("\n⚠️  Please add valid AWS credentials to your .env file:")
    print("   AWS_ACCESS_KEY_ID=AKIA...")
    print("   AWS_SECRET_ACCESS_KEY=...")
    exit(1)

# Test credentials
print("Testing AWS credentials...")
try:
    sts = boto3.client('sts', 
                      aws_access_key_id=access_key,
                      aws_secret_access_key=secret_key,
                      region_name=region)
    
    identity = sts.get_caller_identity()
    print("✅ AWS credentials are VALID!")
    print(f"   Account: {identity.get('Account')}")
    print(f"   User: {identity.get('Arn')}")
    
    # Test S3
    print("\nTesting S3 access...")
    s3 = boto3.client('s3',
                     aws_access_key_id=access_key,
                     aws_secret_access_key=secret_key,
                     region_name=region)
    
    buckets = s3.list_buckets()
    print(f"✅ S3 access works! Found {len(buckets['Buckets'])} buckets")
    for bucket in buckets['Buckets'][:3]:
        print(f"   - {bucket['Name']}")
    
except ClientError as e:
    error_code = e.response['Error']['Code']
    print(f"❌ AWS Error: {error_code}")
    print(f"   Message: {e.response['Error']['Message']}")
    
    if error_code == 'InvalidAccessKeyId':
        print("\n💡 Your AWS Access Key ID is invalid")
    elif error_code == 'SignatureDoesNotMatch':
        print("\n💡 Your AWS Secret Access Key is incorrect")
    else:
        print(f"\n💡 Check your AWS credentials and permissions")

except Exception as e:
    print(f"❌ Error: {str(e)}")

print("\n" + "=" * 40)
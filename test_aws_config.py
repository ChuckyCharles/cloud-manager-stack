#!/usr/bin/env python3

"""
AWS Configuration Test Script
This script helps you verify your AWS credentials and endpoint configuration
"""

import os
import sys
import asyncio
import requests
from pathlib import Path

# Add the project root to the Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root / "cloud_manager_back"))

from app.core.config import settings
from app.core.aws import AWSClient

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

def test_environment_config():
    """Test if environment configuration is loaded correctly"""
    print_header("Testing Environment Configuration")
    
    # Check if .env file exists
    env_file = project_root / ".env"
    if env_file.exists():
        print_success(f".env file found: {env_file}")
    else:
        print_error(f".env file not found: {env_file}")
        return False
    
    # Check critical environment variables
    critical_vars = [
        ("AWS_ACCESS_KEY_ID", settings.AWS_ACCESS_KEY_ID),
        ("AWS_SECRET_ACCESS_KEY", settings.AWS_SECRET_ACCESS_KEY),
        ("AWS_REGION", settings.AWS_REGION),
        ("CORS_ORIGINS", settings.CORS_ORIGINS),
        ("SECRET_KEY", settings.SECRET_KEY)
    ]
    
    all_good = True
    for var_name, var_value in critical_vars:
        if var_value and var_value != f"your-{var_name.lower().replace('_', '-')}-here":
            print_success(f"{var_name}: {'*' * min(len(str(var_value)), 20)}...")
        else:
            print_error(f"{var_name}: Not configured or using placeholder value")
            all_good = False
    
    return all_good

def test_backend_connection():
    """Test if the backend is running and accessible"""
    print_header("Testing Backend Connection")
    
    try:
        response = requests.get("http://localhost:8000/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print_success(f"Backend is running (Environment: {data.get('environment', 'unknown')})")
            print_success(f"Backend version: {data.get('version', 'unknown')}")
            return True
        else:
            print_error(f"Backend returned status code: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print_error("Cannot connect to backend at http://localhost:8000")
        print_warning("Make sure your backend server is running with: uvicorn app.main:app --reload")
        return False
    except Exception as e:
        print_error(f"Error connecting to backend: {str(e)}")
        return False

def test_aws_endpoints():
    """Test AWS API endpoints"""
    print_header("Testing AWS API Endpoints")
    
    base_url = "http://localhost:8000/api/v1/aws"
    endpoints = [
        ("/credentials", "POST", {"access_key_id": "test", "secret_access_key": "test", "region": "us-east-1"}),
        ("/ec2/instances", "GET", None),
        ("/s3/buckets", "GET", None),
        ("/vpcs", "GET", None),
        ("/ec2/images", "GET", None)
    ]
    
    all_endpoints_ok = True
    
    for endpoint, method, data in endpoints:
        try:
            if method == "GET":
                response = requests.get(f"{base_url}{endpoint}", timeout=10)
            else:
                response = requests.post(f"{base_url}{endpoint}", json=data, timeout=10)
            
            if response.status_code in [200, 400, 401, 403]:  # Expected status codes
                print_success(f"Endpoint {method} {endpoint}: Accessible (Status: {response.status_code})")
            else:
                print_warning(f"Endpoint {method} {endpoint}: Unexpected status {response.status_code}")
                all_endpoints_ok = False
                
        except requests.exceptions.ConnectionError:
            print_error(f"Endpoint {method} {endpoint}: Connection failed")
            all_endpoints_ok = False
        except Exception as e:
            print_error(f"Endpoint {method} {endpoint}: {str(e)}")
            all_endpoints_ok = False
    
    return all_endpoints_ok

async def test_aws_credentials():
    """Test AWS credentials by making actual AWS API calls"""
    print_header("Testing AWS Credentials")
    
    if not settings.AWS_ACCESS_KEY_ID or settings.AWS_ACCESS_KEY_ID == "your-aws-access-key-id-here":
        print_warning("AWS credentials not configured in .env file")
        print_info("Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in your .env file")
        return False
    
    try:
        aws_client = AWSClient()
        
        # Try to get caller identity (minimal AWS API call)
        import boto3
        sts = boto3.client(
            'sts',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        
        identity = sts.get_caller_identity()
        print_success(f"AWS credentials valid - Account: {identity.get('Account', 'unknown')}")
        print_success(f"User/Role ARN: {identity.get('Arn', 'unknown')}")
        return True
        
    except Exception as e:
        print_error(f"AWS credentials test failed: {str(e)}")
        print_warning("Please check your AWS credentials in the .env file")
        return False

def test_frontend_config():
    """Test frontend configuration"""
    print_header("Testing Frontend Configuration")
    
    try:
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print_success("Frontend is running and accessible")
            return True
        else:
            print_warning(f"Frontend returned status code: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print_warning("Frontend not accessible at http://localhost:3000")
        print_info("Make sure your frontend is running with: npm run dev")
        return False
    except Exception as e:
        print_error(f"Error connecting to frontend: {str(e)}")
        return False

def print_troubleshooting_tips():
    """Print troubleshooting tips"""
    print_header("Troubleshooting Tips")
    
    print_info("If you're having issues, try these steps:")
    print("1. 📝 Configure your AWS credentials in the .env file:")
    print("   AWS_ACCESS_KEY_ID=your-actual-access-key-id")
    print("   AWS_SECRET_ACCESS_KEY=your-actual-secret-access-key")
    print()
    print("2. 🔄 Restart your backend server:")
    print("   cd cloud_manager_back")
    print("   uvicorn app.main:app --reload")
    print()
    print("3. 🌐 Test the API endpoints manually:")
    print("   curl http://localhost:8000/health")
    print("   curl http://localhost:8000/api/v1/aws/ec2/instances")
    print()
    print("4. 🔍 Check backend logs for error details")
    print()
    print("5. 🛡️ Ensure your AWS credentials have necessary permissions:")
    print("   - EC2: DescribeInstances, RunInstances, DescribeImages")
    print("   - S3: ListAllMyBuckets, CreateBucket, GetBucketLocation")
    print("   - VPC: DescribeVpcs")
    print()

def main():
    """Main test function"""
    print(f"{Colors.BOLD}🧪 AWS Configuration Test Suite{Colors.ENDC}")
    print("=" * 50)
    
    tests = [
        ("Environment Configuration", test_environment_config),
        ("Backend Connection", test_backend_connection),
        ("AWS API Endpoints", test_aws_endpoints),
        ("Frontend Access", test_frontend_config)
    ]
    
    results = {}
    
    # Run synchronous tests
    for test_name, test_func in tests:
        results[test_name] = test_func()
    
    # Run async AWS credentials test
    try:
        results["AWS Credentials"] = asyncio.run(test_aws_credentials())
    except Exception as e:
        print_error(f"AWS credentials test failed: {str(e)}")
        results["AWS Credentials"] = False
    
    # Print summary
    print_header("Test Summary")
    passed = 0
    total = len(results)
    
    for test_name, result in results.items():
        if result:
            print_success(f"{test_name}")
            passed += 1
        else:
            print_error(f"{test_name}")
    
    print(f"\n{Colors.BOLD}Results: {passed}/{total} tests passed{Colors.ENDC}")
    
    if passed == total:
        print_success("🎉 All tests passed! Your AWS configuration looks good.")
    else:
        print_warning("⚠️  Some tests failed. Check the issues above.")
        print_troubleshooting_tips()
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
#!/usr/bin/env python3

"""Test Backend API endpoints to identify the exact error"""

import requests
import json
import sys

def test_endpoint(url, method="GET", data=None, description=""):
    """Test a single endpoint and return detailed results"""
    print(f"\n🧪 Testing: {description or url}")
    print(f"   Method: {method}")
    
    try:
        if method.upper() == "GET":
            response = requests.get(url, timeout=10)
        elif method.upper() == "POST":
            response = requests.post(url, json=data, timeout=10)
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            try:
                json_data = response.json()
                print(f"   Success: {json.dumps(json_data, indent=2)[:200]}...")
                return True
            except:
                print(f"   Success: {response.text[:200]}...")
                return True
        else:
            print(f"   Error: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print(f"   ❌ Connection failed - is the backend running?")
        return False
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
        return False

def main():
    """Test all backend endpoints"""
    print("🔍 Backend API Diagnostic Test")
    print("=" * 50)
    
    base_url = "http://localhost:8000"
    
    # Test basic health first
    health_ok = test_endpoint(f"{base_url}/health", description="Health Check")
    
    if not health_ok:
        print("\n❌ Backend is not responding. Please:")
        print("1. Check if backend is running")
        print("2. Start it with: cd cloud_manager_back && uvicorn app.main:app --reload")
        return False
    
    # Test AWS endpoints
    aws_endpoints = [
        ("/api/v1/aws/ec2/instances", "GET", None, "EC2 Instances"),
        ("/api/v1/aws/s3/buckets", "GET", None, "S3 Buckets"),
        ("/api/v1/aws/vpcs", "GET", None, "VPCs"),
        ("/api/v1/aws/ec2/images", "GET", None, "EC2 Images")
    ]
    
    results = []
    for endpoint, method, data, desc in aws_endpoints:
        url = f"{base_url}{endpoint}"
        result = test_endpoint(url, method, data, desc)
        results.append((desc, result))
    
    # Test resource creation
    test_bucket_creation = test_endpoint(
        f"{base_url}/api/v1/aws/s3/create-bucket",
        "POST",
        {"bucket_name": f"test-diagnostic-bucket-123456", "region": "us-east-1"},
        "S3 Bucket Creation Test"
    )
    results.append(("S3 Bucket Creation", test_bucket_creation))
    
    # Summary
    print("\n📊 Test Results Summary:")
    print("-" * 30)
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
    
    print(f"\nResults: {passed}/{total} tests passed")
    
    if passed == 0:
        print("\n🚨 All AWS endpoints are failing!")
        print("\nPossible causes:")
        print("1. Backend server needs to be restarted after .env changes")
        print("2. Error in AWS client initialization")
        print("3. Missing dependencies in backend")
        print("4. Database connection issues")
        print("\nTroubleshooting steps:")
        print("1. Restart backend: cd cloud_manager_back && uvicorn app.main:app --reload")
        print("2. Check backend logs for error details")
        print("3. Verify .env file is in the correct location")
    elif passed < total:
        print("\n⚠️ Some endpoints are failing")
        print("Check the failed endpoints above for specific errors")
    else:
        print("\n🎉 All endpoints are working!")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
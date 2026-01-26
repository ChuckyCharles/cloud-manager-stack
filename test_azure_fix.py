"""
Test script to verify Azure resource provisioning fixes

This script tests:
1. Azure SDK installation
2. Azure credentials authentication
3. Storage Account creation
4. Virtual Machine creation (optional, commented out due to cost)

Prerequisites:
- Azure SDK packages must be installed
- Azure credentials must be set in .env file or passed to the script
"""

import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'cloud_manager_back'))

import asyncio
from app.core.azure import AzureClient, AZURE_SDK_AVAILABLE

def test_azure_sdk_installation():
    """Test if Azure SDK is installed"""
    print("=" * 60)
    print("TEST 1: Azure SDK Installation")
    print("=" * 60)
    
    if AZURE_SDK_AVAILABLE:
        print("✓ Azure SDK is installed")
        return True
    else:
        print("✗ Azure SDK is NOT installed")
        print("\nPlease install Azure SDK packages:")
        print("pip install azure-identity azure-mgmt-compute azure-mgmt-storage azure-mgmt-network azure-mgmt-resource")
        return False

async def test_azure_credentials():
    """Test Azure credentials authentication"""
    print("\n" + "=" * 60)
    print("TEST 2: Azure Credentials Authentication")
    print("=" * 60)
    
    try:
        # Get credentials from environment or prompt
        client_id = os.getenv('AZURE_CLIENT_ID')
        client_secret = os.getenv('AZURE_CLIENT_SECRET')
        tenant_id = os.getenv('AZURE_TENANT_ID')
        subscription_id = os.getenv('AZURE_SUBSCRIPTION_ID')
        
        if not all([client_id, client_secret, tenant_id, subscription_id]):
            print("✗ Azure credentials not found in environment variables")
            print("\nRequired environment variables:")
            print("  - AZURE_CLIENT_ID")
            print("  - AZURE_CLIENT_SECRET")
            print("  - AZURE_TENANT_ID")
            print("  - AZURE_SUBSCRIPTION_ID")
            print("\nPlease set these in your .env file or environment")
            return False
        
        # Create Azure client with credentials
        azure_client = AzureClient()
        azure_client.set_credentials(
            client_id=client_id,
            client_secret=client_secret,
            tenant_id=tenant_id,
            subscription_id=subscription_id
        )
        
        print(f"✓ Azure credentials set successfully")
        print(f"  Subscription ID: {subscription_id}")
        
        # Test by listing storage accounts
        print("\n  Testing connection by listing storage accounts...")
        storage_accounts = await azure_client.get_storage_accounts()
        print(f"✓ Successfully connected to Azure")
        print(f"  Found {len(storage_accounts)} storage account(s)")
        
        return True
        
    except Exception as e:
        print(f"✗ Error with Azure credentials: {str(e)}")
        return False

async def test_storage_account_creation():
    """Test Azure Storage Account creation"""
    print("\n" + "=" * 60)
    print("TEST 3: Storage Account Creation")
    print("=" * 60)
    
    try:
        # Get credentials
        client_id = os.getenv('AZURE_CLIENT_ID')
        client_secret = os.getenv('AZURE_CLIENT_SECRET')
        tenant_id = os.getenv('AZURE_TENANT_ID')
        subscription_id = os.getenv('AZURE_SUBSCRIPTION_ID')
        
        if not all([client_id, client_secret, tenant_id, subscription_id]):
            print("✗ Skipping - Azure credentials not found")
            return False
        
        # Create Azure client
        azure_client = AzureClient()
        azure_client.set_credentials(
            client_id=client_id,
            client_secret=client_secret,
            tenant_id=tenant_id,
            subscription_id=subscription_id
        )
        
        # Generate unique storage account name (lowercase, no special chars, max 24 chars)
        import time
        storage_name = f"testsa{int(time.time() % 10000000)}"
        
        print(f"\nAttempting to create storage account: {storage_name}")
        print(f"  Location: East US")
        print(f"  SKU: Standard_LRS")
        print(f"  Resource Group: CloudManagerRG (auto-created if needed)")
        print("\nThis may take 1-2 minutes...")
        
        result = await azure_client.create_storage_account(
            name=storage_name,
            location="East US",
            sku="Standard_LRS",
            resource_group_name="CloudManagerRG"
        )
        
        print("\n✓ Storage Account created successfully!")
        print(f"  Name: {result['name']}")
        print(f"  Location: {result['location']}")
        print(f"  Status: {result['status']}")
        
        print("\n⚠️  Note: Remember to delete this test resource to avoid charges:")
        print(f"  az storage account delete --name {storage_name} --resource-group CloudManagerRG")
        
        return True
        
    except Exception as e:
        print(f"\n✗ Error creating storage account: {str(e)}")
        import traceback
        print("\nFull error:")
        traceback.print_exc()
        return False

async def test_vm_creation():
    """Test Azure VM creation (DISABLED by default due to cost)"""
    print("\n" + "=" * 60)
    print("TEST 4: Virtual Machine Creation (DISABLED)")
    print("=" * 60)
    print("VM creation test is disabled by default to avoid Azure costs.")
    print("To enable, uncomment the code in this function and run again.")
    print("Estimated cost: ~$10-30/month if left running")
    return None
    
    # UNCOMMENT BELOW TO ENABLE VM CREATION TEST
    """
    try:
        # Get credentials
        client_id = os.getenv('AZURE_CLIENT_ID')
        client_secret = os.getenv('AZURE_CLIENT_SECRET')
        tenant_id = os.getenv('AZURE_TENANT_ID')
        subscription_id = os.getenv('AZURE_SUBSCRIPTION_ID')
        
        if not all([client_id, client_secret, tenant_id, subscription_id]):
            print("✗ Skipping - Azure credentials not found")
            return False
        
        # Create Azure client
        azure_client = AzureClient()
        azure_client.set_credentials(
            client_id=client_id,
            client_secret=client_secret,
            tenant_id=tenant_id,
            subscription_id=subscription_id
        )
        
        # Generate unique VM name
        import time
        vm_name = f"test-vm-{int(time.time() % 10000)}"
        
        print(f"\nAttempting to create VM: {vm_name}")
        print(f"  Location: East US")
        print(f"  Size: Standard_B1s (smallest/cheapest)")
        print(f"  OS: Ubuntu 22.04 LTS")
        print(f"  Resource Group: CloudManagerRG")
        print("\nThis may take 3-5 minutes...")
        
        result = await azure_client.create_virtual_machine(
            name=vm_name,
            location="East US",
            vm_size="Standard_B1s",
            resource_group_name="CloudManagerRG"
        )
        
        print("\n✓ Virtual Machine created successfully!")
        print(f"  Name: {result['name']}")
        print(f"  Location: {result['location']}")
        print(f"  Size: {result['vm_size']}")
        print(f"  Status: {result['status']}")
        print(f"  Public IP: {result['public_ip']}")
        
        print("\n⚠️  IMPORTANT: Delete this VM to avoid charges!")
        print(f"  az vm delete --name {vm_name} --resource-group CloudManagerRG --yes")
        
        return True
        
    except Exception as e:
        print(f"\n✗ Error creating VM: {str(e)}")
        import traceback
        print("\nFull error:")
        traceback.print_exc()
        return False
    """

async def main():
    """Run all tests"""
    print("\n" + "=" * 60)
    print("AZURE RESOURCE PROVISIONING FIX - TEST SUITE")
    print("=" * 60)
    
    # Test 1: Azure SDK Installation
    sdk_ok = test_azure_sdk_installation()
    if not sdk_ok:
        print("\n" + "=" * 60)
        print("TESTS STOPPED - Azure SDK not installed")
        print("=" * 60)
        return
    
    # Test 2: Azure Credentials
    creds_ok = await test_azure_credentials()
    if not creds_ok:
        print("\n" + "=" * 60)
        print("TESTS STOPPED - Azure credentials not configured")
        print("=" * 60)
        return
    
    # Test 3: Storage Account Creation
    storage_ok = await test_storage_account_creation()
    
    # Test 4: VM Creation (disabled by default)
    vm_ok = await test_vm_creation()
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    print(f"1. Azure SDK Installation: {'✓ PASS' if sdk_ok else '✗ FAIL'}")
    print(f"2. Azure Credentials: {'✓ PASS' if creds_ok else '✗ FAIL'}")
    print(f"3. Storage Account Creation: {'✓ PASS' if storage_ok else '✗ FAIL'}")
    print(f"4. VM Creation: {'⊘ DISABLED' if vm_ok is None else ('✓ PASS' if vm_ok else '✗ FAIL')}")
    print("=" * 60)
    
    if sdk_ok and creds_ok and storage_ok:
        print("\n🎉 All enabled tests passed! Azure provisioning is working.")
    else:
        print("\n⚠️  Some tests failed. Review the output above for details.")

if __name__ == "__main__":
    asyncio.run(main())

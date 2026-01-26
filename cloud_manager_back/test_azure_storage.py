import asyncio
import sys
import os

# Add the app directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.azure import AzureClient
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_storage_creation():
    """Test Azure storage account creation"""
    try:
        logger.info("=" * 80)
        logger.info("Testing Azure Storage Account Creation")
        logger.info("=" * 80)
        
        # Initialize Azure client
        logger.info("\n1. Initializing Azure Client...")
        azure_client = AzureClient()
        
        # Test configuration
        storage_name = "teststorageacc2026"  # Must be unique, lowercase, 3-24 chars
        location = "Central India"  # Use your allowed region
        sku = "Standard_LRS"
        
        logger.info(f"\n2. Creating storage account with:")
        logger.info(f"   - Name: {storage_name}")
        logger.info(f"   - Location: {location}")
        logger.info(f"   - SKU: {sku}")
        logger.info(f"\n   This may take 30-60 seconds...")
        
        # Create storage account
        result = await azure_client.create_storage_account(
            name=storage_name,
            location=location,
            sku=sku
        )
        
        logger.info(f"\n3. SUCCESS! Storage account created:")
        logger.info(f"   {result}")
        logger.info("=" * 80)
        
        return result
        
    except Exception as e:
        logger.error(f"\n3. FAILED! Error: {type(e).__name__}: {str(e)}")
        logger.error("=" * 80)
        import traceback
        traceback.print_exc()
        return None

if __name__ == "__main__":
    result = asyncio.run(test_storage_creation())
    if result:
        print(f"\n✅ Test PASSED - Storage account created successfully!")
    else:
        print(f"\n❌ Test FAILED - See error details above")

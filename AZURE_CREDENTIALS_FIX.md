# 🔧 Azure Credentials Fix Guide

## 🚨 **Current Issue**
The error `AADSTS7000215: Invalid client secret provided` means you're using the **Client Secret ID** instead of the **Client Secret Value**.

## 🔍 **What You Need to Do**

### Step 1: Get the Correct Client Secret Value

1. **Go to Azure Portal**: https://portal.azure.com
2. **Navigate to**: Azure Active Directory → App registrations
3. **Find your app**: `adb82c30-debe-4b71-91a3-177ba53dc82c`
4. **Go to**: "Certificates & secrets"
5. **Click**: "New client secret"
6. **Add description**: "Cloud Manager Platform"
7. **Set expiration**: 24 months
8. **Click**: "Add"
9. **⚠️ IMPORTANT**: Copy the **SECRET VALUE** (not the Secret ID!)

### Step 2: Update Your Environment Variables

Create or update your `.env` file in the `cloud_manager_back` directory:

```bash
# Azure Configuration
AZURE_CLIENT_ID=adb82c30-debe-4b71-91a3-177ba53dc82c
AZURE_CLIENT_SECRET=YOUR_NEW_SECRET_VALUE_HERE  # ← This should be the VALUE, not ID
AZURE_TENANT_ID=eeb8ef1f-7e09-4fef-988a-a6ac56860df6
AZURE_SUBSCRIPTION_ID=c8d85b79-cae6-4adf-a7ef-141b5c9dd8c2
```

### Step 3: Required Permissions

Make sure your Azure app has these permissions:

1. **Microsoft Graph**:
   - `Application.ReadWrite.All`
   - `Directory.ReadWrite.All`

2. **Azure Service Management**:
   - `user_impersonation`

3. **Subscription Level**:
   - Assign **Contributor** role to your app on the subscription

### Step 4: Test the Connection

1. **Restart the backend**:
   ```bash
   cd cloud_manager_back
   source myenv/bin/activate
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Try creating an Azure VM again**

## 🔍 **Troubleshooting**

### Common Issues:
- **Secret expired**: Create a new client secret
- **Wrong secret**: Use the Secret VALUE, not the Secret ID
- **Missing permissions**: Ensure the app has proper roles assigned
- **Tenant mismatch**: Verify the tenant ID is correct

### How to Check if Credentials are Working:
```bash
# Test Azure authentication
cd cloud_manager_back
source myenv/bin/activate
python3 -c "
from azure.identity import DefaultAzureCredential
from azure.mgmt.compute import ComputeManagementClient

try:
    credential = DefaultAzureCredential()
    client = ComputeManagementClient(credential, 'c8d85b79-cae6-4adf-a7ef-141b5c9dd8c2')
    print('✅ Azure credentials are working!')
except Exception as e:
    print(f'❌ Azure authentication failed: {e}')
"
```

## 📝 **Summary**

The main issue is that you're using the **Client Secret ID** (`6299a562-9420-4836-9e15-a15ed7d1bb59`) instead of the **Client Secret Value**. 

**Fix**: Get the actual secret value from Azure Portal and update your environment variables.

After fixing this, your Azure VM creation should work properly! 🚀

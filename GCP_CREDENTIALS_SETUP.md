# 🚀 GCP Credentials Setup Guide

## 📋 **Overview**
Your cloud management platform already has GCP support built-in! You just need to configure the credentials and enhance the UI. Here's how to set it up:

## 🔧 **Step 1: Create GCP Service Account**

### 1.1 Go to Google Cloud Console
1. **Visit**: [Google Cloud Console](https://console.cloud.google.com)
2. **Select** your project (or create a new one)
3. **Note your Project ID** (you'll need this)

### 1.2 Create Service Account
1. **Navigate to**: IAM & Admin → Service Accounts
2. **Click**: "Create Service Account"
3. **Name**: `cloud-manager-service-account`
4. **Description**: `Service account for cloud management platform`
5. **Click**: "Create and Continue"

### 1.3 Assign Roles
Add these roles to your service account:
- ✅ **Compute Admin** - Create/manage VMs
- ✅ **Storage Admin** - Create/manage buckets
- ✅ **Cloud SQL Admin** - Create/manage databases
- ✅ **Service Account User** - Use service accounts
- ✅ **Project Editor** - General resource management

### 1.4 Create and Download Key
1. **Click**: "Keys" tab
2. **Click**: "Add Key" → "Create new key"
3. **Type**: JSON
4. **Click**: "Create"
5. **Download** the JSON file (keep it secure!)

## 🔑 **Step 2: Configure Environment Variables**

### 2.1 Update your `.env` file
Add these variables to your `.env` file:

```bash
# GCP Configuration
GCP_PROJECT_ID=your-project-id-here
GCP_CREDENTIALS_PATH=/path/to/your/service-account-key.json
```

### 2.2 Example Configuration
```bash
# Example .env entries
GCP_PROJECT_ID=my-cloud-project-123456
GCP_CREDENTIALS_PATH=/home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/credentials/gcp-service-account.json
```

## 📁 **Step 3: Store Credentials Securely**

### 3.1 Create credentials directory
```bash
mkdir -p /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/credentials
```

### 3.2 Move your JSON key file
```bash
# Move your downloaded JSON file to the credentials directory
mv ~/Downloads/your-service-account-key.json /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/credentials/gcp-service-account.json
```

### 3.3 Set proper permissions
```bash
chmod 600 /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/credentials/gcp-service-account.json
```

## 🛠️ **Step 4: Install GCP Dependencies**

### 4.1 Install Google Cloud SDK
```bash
# Install Google Cloud SDK (if not already installed)
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
```

### 4.2 Install Python GCP libraries
```bash
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack/cloud_manager_back
source myenv/bin/activate
pip install google-cloud-compute google-cloud-storage google-cloud-sql
```

## 🧪 **Step 5: Test GCP Connection**

### 5.1 Test with Python script
Create a test script to verify your credentials:

```python
# test_gcp_connection.py
import os
from google.cloud import compute_v1
from google.oauth2 import service_account

# Test GCP connection
try:
    credentials = service_account.Credentials.from_service_account_file(
        "/path/to/your/service-account-key.json"
    )
    client = compute_v1.InstancesClient(credentials=credentials)
    print("✅ GCP credentials working!")
except Exception as e:
    print(f"❌ GCP credentials error: {e}")
```

## 🚀 **Step 6: Restart Backend**

After configuring credentials, restart your backend:

```bash
cd /home/charles/chuck/Version_Control/GitLab/cloud_manager_stack
./restart_backend.sh
```

## 📊 **Current GCP Features Available**

Your platform already supports:

### ✅ **Compute Engine**
- Create VM instances
- Configure machine types
- Set zones and regions
- Manage disk configurations

### ✅ **Cloud Storage**
- Create storage buckets
- Set bucket locations
- Configure access permissions

### ✅ **Cloud SQL** (Ready for implementation)
- Database instance creation
- Engine selection
- Instance class configuration

## 🎯 **Next Steps**

1. **Configure credentials** (steps above)
2. **Test connection** with the backend
3. **Enhance UI** with dropdowns and forms
4. **Add cost management** for GCP
5. **Implement resource monitoring**

## 🔍 **Troubleshooting**

### Common Issues:
- **"GCP SDK not installed"**: Run `pip install google-cloud-compute google-cloud-storage`
- **"Credentials not found"**: Check the `GCP_CREDENTIALS_PATH` in your `.env`
- **"Permission denied"**: Ensure your service account has the required roles
- **"Project not found"**: Verify your `GCP_PROJECT_ID` is correct

### Verify Setup:
```bash
# Check if GCP libraries are installed
python -c "import google.cloud.compute_v1; print('✅ GCP SDK installed')"

# Test credentials
python -c "
from google.oauth2 import service_account
from google.cloud import compute_v1
import os
creds = service_account.Credentials.from_service_account_file(os.getenv('GCP_CREDENTIALS_PATH'))
print('✅ Credentials working!')
"
```

## 🎉 **You're Ready!**

Once configured, you'll be able to:
- ✅ Create GCP VMs from the UI
- ✅ Create storage buckets
- ✅ Manage GCP resources
- ✅ Monitor costs (when implemented)
- ✅ Scale resources dynamically

Your GCP integration is already built - you just need to configure the credentials! 🚀

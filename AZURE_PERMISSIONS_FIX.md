# 🔧 Azure Permissions Fix Guide

## 🚨 **Current Issue**
Your Azure app has **Delegated permissions** but needs **Application permissions** to create resources without user interaction.

## 🔍 **What You Need to Do**

### Step 1: Add Application Permissions

1. **Go to Azure Portal**: https://portal.azure.com
2. **Navigate to**: Azure Active Directory → App registrations
3. **Find your app**: `cloud-manager`
4. **Go to**: "API permissions"
5. **Click**: "+ Add a permission"
6. **Select**: "Azure Service Management"
7. **Choose**: "Application permissions" (not Delegated)
8. **Select**: "user_impersonation"
9. **Click**: "Add permissions"

### Step 2: Add Microsoft Graph Application Permissions

1. **Click**: "+ Add a permission"
2. **Select**: "Microsoft Graph"
3. **Choose**: "Application permissions"
4. **Add these permissions**:
   - `Application.ReadWrite.All`
   - `Directory.ReadWrite.All`
   - `User.ReadWrite.All`
5. **Click**: "Add permissions"

### Step 3: Grant Admin Consent

1. **Click**: "Grant admin consent for [Your Organization]"
2. **Confirm**: Yes, grant admin consent

### Step 4: Assign Azure Roles

Your app also needs Azure roles assigned:

1. **Go to**: Azure Portal → Subscriptions
2. **Select**: Your subscription
3. **Go to**: "Access control (IAM)"
4. **Click**: "+ Add" → "Add role assignment"
5. **Role**: "Contributor"
6. **Assign access to**: "User, group, or service principal"
7. **Select**: Your app (`cloud-manager`)
8. **Click**: "Save"

### Step 5: Test the Connection

After making these changes, restart your backend and try creating an Azure VM again.

## 📋 **Required Permissions Summary**

### API Permissions (Application):
- ✅ Azure Service Management: `user_impersonation`
- ✅ Microsoft Graph: `Application.ReadWrite.All`
- ✅ Microsoft Graph: `Directory.ReadWrite.All`
- ✅ Microsoft Graph: `User.ReadWrite.All`

### Azure Roles:
- ✅ Contributor role on your subscription

## 🔍 **Why This Fixes the Issue**

- **Delegated permissions**: Require a signed-in user
- **Application permissions**: Allow the app to act on its own behalf
- **Azure roles**: Give the app permission to create resources

Your current setup only has Delegated permissions, which is why the backend can't create Azure resources without user interaction.

## 🚀 **After the Fix**

Once you've added the Application permissions and Azure roles, your Azure VM creation should work properly!

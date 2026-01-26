import apiClient from '../client';

export interface AzureCredentials {
    client_id: string;
    client_secret: string;
    tenant_id: string;
    subscription_id: string;
}

export interface AzureVM {
    name: string;
    location: string;
    vm_size: string;
    os_type?: string;
    power_state?: string;
}

export interface AzureStorageAccount {
    name: string;
    location: string;
    kind: string;
    sku: string;
    status: string;
}

export interface AzureVMCreateRequest {
    name: string;
    location: string;
    vm_size: string;
}

export interface AzureStorageCreateRequest {
    name: string;
    location: string;
    sku: string;
}

export const azureService = {
    // Set Azure credentials
    async setCredentials(credentials: AzureCredentials) {
        const response = await apiClient.post('/azure/credentials', credentials);
        return response.data;
    },

    // Get all virtual machines
    async getVirtualMachines(): Promise<AzureVM[]> {
        const response = await apiClient.get('/azure/virtual-machines');
        return response.data;
    },

    // Get all storage accounts
    async getStorageAccounts(): Promise<AzureStorageAccount[]> {
        const response = await apiClient.get('/azure/storage-accounts');
        return response.data;
    },

    // Create a virtual machine
    async createVirtualMachine(request: AzureVMCreateRequest) {
        const response = await apiClient.post('/azure/virtual-machines/create', request);
        return response.data;
    },

    // Create a storage account
    async createStorageAccount(request: AzureStorageCreateRequest) {
        const response = await apiClient.post('/azure/storage/create-account', request);
        return response.data;
    },
};

export default azureService;

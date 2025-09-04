import apiClient from '../client';

export const getVMwareVirtualMachines = async () => {
    try {
        const response = await apiClient.get('/vmware/virtual-machines');
        return response.data;
    } catch (error) {
        console.error('Error fetching VMware virtual machines:', error);
        throw error;
    }
};

export const getVMwareDatastores = async () => {
    try {
        const response = await apiClient.get('/vmware/datastores');
        return response.data;
    } catch (error) {
        console.error('Error fetching VMware datastores:', error);
        throw error;
    }
};

export const getVMwareNetworks = async () => {
    try {
        const response = await apiClient.get('/vmware/networks');
        return response.data;
    } catch (error) {
        console.error('Error fetching VMware networks:', error);
        throw error;
    }
}; 
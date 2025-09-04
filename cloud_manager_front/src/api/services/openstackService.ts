import apiClient from '../client';

export const getOpenStackInstances = async () => {
    try {
        const response = await apiClient.get('/openstack/instances');
        return response.data;
    } catch (error) {
        console.error('Error fetching OpenStack instances:', error);
        throw error;
    }
};

export const getOpenStackVolumes = async () => {
    try {
        const response = await apiClient.get('/openstack/volumes');
        return response.data;
    } catch (error) {
        console.error('Error fetching OpenStack volumes:', error);
        throw error;
    }
};

export const getOpenStackNetworks = async () => {
    try {
        const response = await apiClient.get('/openstack/networks');
        return response.data;
    } catch (error) {
        console.error('Error fetching OpenStack networks:', error);
        throw error;
    }
}; 
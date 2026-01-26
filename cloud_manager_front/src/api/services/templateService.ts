import apiClient from '../client';

export const getCloudTemplates = async () => {
    try {
        const response = await apiClient.get('/templates/cloud');
        return response.data;
    } catch (error) {
        console.error('Error fetching cloud templates:', error);
        throw error;
    }
};

export const getKubernetesTemplates = async () => {
    try {
        const response = await apiClient.get('/templates/kubernetes');
        return response.data;
    } catch (error) {
        console.error('Error fetching Kubernetes templates:', error);
        throw error;
    }
};

export const getCustomTemplates = async () => {
    try {
        const response = await apiClient.get('/templates/custom');
        return response.data;
    } catch (error) {
        console.error('Error fetching custom templates:', error);
        throw error;
    }
}; 
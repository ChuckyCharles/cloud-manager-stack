import apiClient from '../client';

export const getKubernetesNodes = async () => {
    try {
        const response = await apiClient.get('/kubernetes/nodes');
        return response.data;
    } catch (error) {
        console.error('Error fetching Kubernetes nodes:', error);
        throw error;
    }
};

export const getKubernetesDeployments = async () => {
    try {
        const response = await apiClient.get('/kubernetes/deployments');
        return response.data;
    } catch (error) {
        console.error('Error fetching Kubernetes deployments:', error);
        throw error;
    }
};

export const getKubernetesPods = async () => {
    try {
        const response = await apiClient.get('/kubernetes/pods');
        return response.data;
    } catch (error) {
        console.error('Error fetching Kubernetes pods:', error);
        throw error;
    }
};

export const getKubernetesServices = async () => {
    try {
        const response = await apiClient.get('/kubernetes/services');
        return response.data;
    } catch (error) {
        console.error('Error fetching Kubernetes services:', error);
        throw error;
    }
}; 
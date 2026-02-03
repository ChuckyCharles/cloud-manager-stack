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

export const getTemplateContent = async (filename: string): Promise<string> => {
    const response = await apiClient.get(`/templates/content/${encodeURIComponent(filename)}`, {
        responseType: 'text',
        transformResponse: (r) => r,
    });
    return response.data;
};

export const getTemplateDownloadUrl = (filename: string): string => {
    const base = (apiClient.defaults.baseURL as string) || 'http://localhost:8000/api/v1';
    const url = new URL(base);
    // base path is typically /api/v1
    return `${url.origin}${url.pathname.replace(/\/$/, '')}/templates/content/${encodeURIComponent(filename)}`;
};

import axios from 'axios';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1', // Your FastAPI backend URL with API prefix
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 120000, // 120 seconds (2 minutes) for long-running cloud operations
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        // Add auth token from localStorage if available
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle errors here
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            if (error.response.status === 401) {
                // Token expired or invalid - clear auth data
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                delete apiClient.defaults.headers.common['Authorization'];
                // Optionally redirect to login
                if (window.location.pathname !== '/') {
                    window.location.href = '/';
                }
            }
            console.error('Response Error:', error.response.data);
        } else if (error.request) {
            // The request was made but no response was received
            console.error('Request Error:', error.request);
        } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Error:', error.message);
        }
        return Promise.reject(error);
    }
);

export default apiClient; 
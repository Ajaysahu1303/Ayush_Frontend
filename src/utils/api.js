import axios from 'axios';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: '', // Let proxy handle /api prefix
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth headers if needed
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Forbidden - redirect to home
      window.location.href = '/';
    } else if (error.response?.status >= 500) {
      // Server error
      console.error('Server error:', error.response?.data);
    }
    
    return Promise.reject(error);
  }
);

export default api; 
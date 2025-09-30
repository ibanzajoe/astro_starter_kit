import axios from 'axios';

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

let _apiClient: any = null;

// Lazy-load API client to avoid SSR issues
export function getApiClient() {
  if (_apiClient) {
    return _apiClient;
  }

  // Get base URL from environment variables
  // For client-side code, we need to use PUBLIC_ prefixed variables in Astro
  const API_BASE_URL = import.meta.env.PUBLIC_API_BASE_URL || import.meta.env.API_URL;

  // Create axios instance with base configuration
  _apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000, // 10 seconds
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to add auth token if available
  _apiClient.interceptors.request.use(
    (config: any) => {
      // Add auth token if available (for future authenticated requests)
      // Only run this on the client side
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        const token = document.cookie
          .split('; ')
          .find(row => row.startsWith('auth_token='))
          ?.split('=')[1];

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor for global error handling
  _apiClient.interceptors.response.use(
    (response: any) => {
      return response;
    },
    (error: any) => {
      const apiError: ApiError = {
        message: error.response?.data?.message || error.message || 'An error occurred',
        status: error.response?.status || 0,
        code: error.response?.data?.code || error.code,
      };

      // Handle specific error cases
      if (error.response?.status === 401) {
        // Unauthorized - redirect to login or clear auth
        // Only run this on the client side
        if (typeof window !== 'undefined' && typeof document !== 'undefined') {
          document.cookie = 'auth_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        }
      }

      return Promise.reject(apiError);
    }
  );

  return _apiClient;
}

// Legacy export for backward compatibility
export const apiClient = {
  get post() { return getApiClient().post.bind(getApiClient()); },
  get get() { return getApiClient().get.bind(getApiClient()); },
  get put() { return getApiClient().put.bind(getApiClient()); },
  get delete() { return getApiClient().delete.bind(getApiClient()); },
};

export default apiClient;
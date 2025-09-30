import axios from 'axios';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  };
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

const API_BASE_URL = import.meta.env.API_URL || import.meta.env.VITE_API_BASE_URL;

// Create axios instance for backend API calls
const backendApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for backend API
backendApiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Backend API error',
      status: error.response?.status || 0,
      code: error.response?.data?.code || error.code,
    };

    return Promise.reject(apiError);
  }
);

export class ApiService {
  /**
   * Login user with backend API
   */
  static async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await backendApiClient.post<LoginResponse>('/login', credentials);
      return response.data;
    } catch (error) {
      throw error; // Re-throw the processed error from interceptor
    }
  }

  /**
   * Logout user
   */
  static async logout(): Promise<void> {
    try {
      // Call backend logout endpoint if available
      await backendApiClient.post('/logout');
    } catch (error) {
      console.warn('Backend logout failed:', error);
    } finally {
      // Always clear local token
      if (typeof document !== 'undefined') {
        document.cookie = 'auth_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      }
    }
  }
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor({ message, status, code }: { message: string; status: number; code?: string }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}
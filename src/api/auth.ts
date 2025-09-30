import { getApiClient } from './index';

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

export class AuthService {
  /**
   * Login user with email and password
   * Calls backend API directly and sets auth cookie
   */
  static async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const apiClient = getApiClient();
      const response = await apiClient.post<LoginResponse>('/login', credentials);

      // If login successful and we have a token, set it in cookies
      if (response.data && response.data.token) {
        this.setAuthCookie(response.data.token);
      }

      return response.data;
    } catch (error) {
      throw error; // Re-throw the processed error from interceptor
    }
  }

  /**
   * Logout user by clearing token
   */
  static async logout(): Promise<void> {
    try {
      // Call logout endpoint if it exists
      const apiClient = getApiClient();
      await apiClient.post('/api/logout');
    } catch (error) {
      // Continue with local logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      // Clear token from cookies
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        document.cookie = 'auth_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      }
    }
  }

  /**
   * Get current auth token from cookies
   */
  static getToken(): string | null {
    if (typeof window === 'undefined') return null;

    const cookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('auth_token='));

    return cookie ? cookie.split('=')[1] : null;
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /**
   * Set auth token in cookies
   * @private
   */
  private static setAuthCookie(token: string): void {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      // Set cookie with 7 days expiration
      const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds
      document.cookie = `auth_token=${token}; Path=/; Max-Age=${maxAge}; SameSite=Strict; Secure`;
    }
  }
}

export default AuthService;
import apiClient from '../client';

export interface RegisterData {
  email: string;
  username: string;
  full_name: string;
  password: string;
  company?: string;
  job_title?: string;
}

export interface LoginData {
  username_or_email: string;
  password: string;
  verification_code?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserDto {
  id: number;
  email: string;
  username: string;
  full_name: string;
  is_active: boolean;
  is_superuser: boolean;
  role_name?: string | null;
}

export interface TokenWithUserResponse extends TokenResponse {
  user?: UserDto;
}

export interface LoginResponse {
  message: string;
  email: string;
}

const authService = {
  /**
   * Register a new user
   */
  async register(data: RegisterData) {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  /**
   * First step of login: Validate credentials and request 2FA code
   */
  async login(data: { username_or_email: string; password: string }): Promise<LoginResponse> {
    const params = new URLSearchParams();
    params.append('username', data.username_or_email);
    params.append('password', data.password);
    
    const response = await apiClient.post('/auth/login', params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  /**
   * Second step of login: Verify 2FA code and get tokens + user
   */
  async verifyLogin(
    data: { username_or_email: string; verification_code: string }
  ): Promise<TokenWithUserResponse> {
    const response = await apiClient.post('/auth/login/verify', {
      username_or_email: data.username_or_email,
      verification_code: data.verification_code,
    });
    return response.data;
  },

  /**
   * Verify email after registration
   */
  async verifyEmail(email: string, code: string) {
    const response = await apiClient.post('/auth/verify-email', {
      email,
      code,
    });
    return response.data;
  },

  /**
   * Resend verification code
   */
  async resendVerificationCode(email: string) {
    const response = await apiClient.post('/auth/send-verification-code', {
      email,
    });
    return response.data;
  },

  /**
   * Get current user info
   */
  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/token/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  },
};

export default authService;


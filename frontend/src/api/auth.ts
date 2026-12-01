import { apiClient } from './client';
import { User, UserRole } from '../types/user';

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

export const authApi = {
  async signup(input: SignupInput): Promise<AuthSession> {
    const res = await apiClient.post<AuthSession>('/auth/signup', input);
    return res.data;
  },

  async login(input: LoginInput): Promise<AuthSession> {
    const res = await apiClient.post<AuthSession>('/auth/login', input);
    return res.data;
  },

  async me(): Promise<User> {
    const res = await apiClient.get<User>('/auth/me');
    return res.data;
  },

  async updateProfile(data: { name?: string; phone?: string; profileImage?: string }): Promise<User> {
    const res = await apiClient.patch<User>('/auth/me', data);
    return res.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Token is discarded client-side regardless
    }
  },
};

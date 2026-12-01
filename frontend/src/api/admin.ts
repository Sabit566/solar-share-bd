import { apiClient } from './client';
import { AdminAnalytics } from '../types/api';
import { User } from '../types/user';
import { SolarListing } from '../types/solar';
import { Subscription } from '../types/subscription';

export const adminApi = {
  /**
   * Platform-wide analytics
   * GET /admin/analytics
   */
  async getAnalytics(): Promise<AdminAnalytics> {
    const res = await apiClient.get<AdminAnalytics>('/admin/analytics');
    if (res && res.data) {
      return res.data;
    }
    throw new Error('Failed to fetch platform analytics');
  },

  /**
   * List users
   * GET /admin/users
   */
  async getUsers(params?: { role?: string; status?: string; limit?: number; nextToken?: string }): Promise<User[]> {
    const res = await apiClient.get<any>('/admin/users', params);
    if (res && res.data) {
      if (Array.isArray(res.data.items)) return res.data.items;
      if (Array.isArray(res.data)) return res.data;
    }
    return [];
  },

  /**
   * Update user status (ACTIVE / SUSPENDED / DELETED)
   * PATCH /admin/users/{id}/status
   */
  async updateUserStatus(userId: string, status: 'ACTIVE' | 'SUSPENDED' | 'DELETED'): Promise<User> {
    const res = await apiClient.patch<User>(`/admin/users/${userId}/status`, { status });
    if (res && res.data) {
      return res.data;
    }
    throw new Error('Failed to update user status');
  },

  /**
   * Update user role (CUSTOMER / PROVIDER / ADMIN)
   * PATCH /admin/users/{id}/role
   */
  async updateUserRole(userId: string, role: 'CUSTOMER' | 'PROVIDER' | 'ADMIN'): Promise<User> {
    const res = await apiClient.patch<User>(`/admin/users/${userId}/role`, { role });
    if (res && res.data) {
      return res.data;
    }
    throw new Error('Failed to update user role');
  },

  /**
   * List all listings
   * GET /admin/listings
   */
  async getListings(params?: { status?: string; area?: string; limit?: number; nextToken?: string }): Promise<SolarListing[]> {
    const res = await apiClient.get<any>('/admin/listings', params);
    if (res && res.data) {
      if (Array.isArray(res.data.items)) return res.data.items;
      if (Array.isArray(res.data)) return res.data;
    }
    return [];
  },

  /**
   * List all subscriptions
   * GET /admin/subscriptions
   */
  async getSubscriptions(params?: { status?: string; limit?: number; nextToken?: string }): Promise<Subscription[]> {
    const res = await apiClient.get<any>('/admin/subscriptions', params);
    if (res && res.data) {
      if (Array.isArray(res.data.items)) return res.data.items;
      if (Array.isArray(res.data)) return res.data;
    }
    return [];
  }
};

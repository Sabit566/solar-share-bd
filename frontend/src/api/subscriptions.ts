import { apiClient } from './client';
import { Subscription, CreateSubscriptionInput } from '../types/subscription';
import { PaginatedData } from '../types/api';

export const subscriptionsApi = {
  /**
   * List authenticated user's subscriptions (CUSTOMER / PROVIDER)
   * GET /subscriptions
   */
  async list(params?: { status?: string; limit?: number; nextToken?: string }): Promise<PaginatedData<Subscription>> {
    const res = await apiClient.get<PaginatedData<Subscription>>('/subscriptions', params);
    if (res && res.data) {
      if (Array.isArray(res.data)) {
        return {
          items: res.data,
          pagination: { count: res.data.length, total: res.data.length, nextToken: null, limit: params?.limit || 20 }
        };
      }
      return res.data;
    }
    return {
      items: [],
      pagination: { count: 0, total: 0, nextToken: null, limit: params?.limit || 20 }
    };
  },

  /**
   * Get a specific subscription by ID
   * GET /subscriptions/{id}
   */
  async getById(id: string): Promise<Subscription> {
    const res = await apiClient.get<Subscription>(`/subscriptions/${id}`);
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Subscription '${id}' not found`);
  },

  /**
   * Create a new subscription
   * POST /subscriptions
   */
  async create(req: CreateSubscriptionInput): Promise<Subscription> {
    const res = await apiClient.post<Subscription>('/subscriptions', req);
    if (res && res.data) {
      return res.data;
    }
    throw new Error('Failed to create subscription');
  },

  /**
   * Cancel a subscription
   * POST /subscriptions/{id}/cancel
   */
  async cancel(id: string, reason: string = 'Plans changed'): Promise<Subscription> {
    const res = await apiClient.post<Subscription>(`/subscriptions/${id}/cancel`, { reason });
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Failed to cancel subscription '${id}'`);
  },

};

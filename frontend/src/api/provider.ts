import { apiClient } from './client';
import { ProviderDashboardStats } from '../types/api';

export const providerApi = {
  async getDashboard(): Promise<ProviderDashboardStats> {
    const res = await apiClient.get<any>('/provider/dashboard');
    const d = res?.data ?? {};
    return {
      ...d,
      upcomingSubscriptions: d.pastDueSubscriptions ?? [],
      completedSubscriptions: d.activeSubscriptions ?? 0,
    } as ProviderDashboardStats;
  },
  async getListingsSummary(): Promise<any[]> {
    const res = await apiClient.get<{ items: any[] }>('/provider/listings-summary');
    return res?.data?.items ?? [];
  }
};

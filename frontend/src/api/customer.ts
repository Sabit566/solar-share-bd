import { apiClient } from './client';
import { CustomerDashboardStats } from '../types/api';

export const customerApi = {
  async getDashboard(): Promise<CustomerDashboardStats> {
    const res = await apiClient.get<any>('/customer/dashboard');
    const d = res?.data ?? {};
    return {
      activeSubscriptions: d.activeSubscriptions ?? [],
      pastDueSubscriptions: d.pastDueSubscriptions ?? [],
      upcomingBilling: d.upcomingBilling ?? [],
      totalSubscriptions: d.totalSubscriptions ?? 0,
      cancelledSubscriptions: d.cancelledSubscriptions ?? 0,
      favoriteCount: d.favoriteCount ?? 0,
      unreadNotifications: d.unreadNotifications ?? 0,
      recentSubscriptions: d.recentSubscriptions ?? [],
      recentNotifications: d.recentNotifications ?? [],
      // UI compat aliases
      ...(d as any),
      upcomingSubscriptions: d.upcomingBilling ?? [],
      activeSubscription: (d.activeSubscriptions ?? [])[0] ?? null,
      completedSubscriptions: 0,
      pastSubscriptions: d.recentSubscriptions ?? [],
      systemCount: 0,
    } as CustomerDashboardStats;
  }
};

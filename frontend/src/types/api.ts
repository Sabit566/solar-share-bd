export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginatedData<T> {
  items: T[];
  pagination: {
    count: number;
    total: number;
    nextToken: string | null;
    limit: number;
  };
}

export interface Dispute {
  disputeId: string;
  subscriptionId: string;
  reportedBy: string;
  reason: string;
  description: string;
  evidence?: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  resolution?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformReport {
  reportId: string;
  targetType: 'LISTING' | 'USER' | 'SUBSCRIPTION' | 'MESSAGE';
  targetId: string;
  reason: string;
  description: string;
  reportedBy: string;
  status: 'PENDING' | 'REVIEWED' | 'ACTIONED' | 'DISMISSED';
  createdAt: string;
}

export interface SubscriptionSummary {
  subscriptionId: string;
  listingId: string;
  providerId: string;
  customerId: string;
  monthlyKwh: number;
  totalAmount: number;
  providerEarnings?: number;
  currentPeriod?: string;
  nextBillingDate?: string;
  subscriptionStatus: string;
  paymentStatus: string;
  baseAmount?: number;
  platformFee?: number;
  startDate?: string;
  amount?: number;
  latitude?: number;
  longitude?: number;
  qrVerificationCode?: string;
  qrData?: string;
  listingTitle?: string;
  listingAddress?: string;
}

export interface ProviderDashboardStats {
  totalListings: number;
  activeListings: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  pastDueSubscriptions: number;
  cancelledSubscriptions: number;
  totalEarnings: number;
  pendingEarnings: number;
  averageRating: number;
  upcomingSubscriptions?: any;
  completedSubscriptions?: number;
  recentSubscriptions: SubscriptionSummary[];
  recentNotifications?: Array<any>;
}

export interface CustomerDashboardStats {
  activeSubscriptions: SubscriptionSummary[];
  pastDueSubscriptions: SubscriptionSummary[];
  upcomingBilling: SubscriptionSummary[];
  totalSubscriptions: number;
  cancelledSubscriptions: number;
  favoriteCount: number;
  unreadNotifications: number;
  upcomingSubscriptions?: any;
  activeSubscription?: SubscriptionSummary | null;
  completedSubscriptions?: number;
  pastSubscriptions?: any[];
  systemCount?: number;
  recentSubscriptions?: SubscriptionSummary[];
  recentNotifications?: Array<any>;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalCustomers: number;
  totalProviders: number;
  totalListings: number;
  activeListings: number;
  totalSubscriptions: number;
  totalRevenue: number;
  platformEarnings: number;
  averageRating: number;
  subscriptionsToday: number;
  revenueToday: number;
}

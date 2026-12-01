export type SubscriptionStatus =
  | 'PENDING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'CANCELLED'
  | 'DISPUTED'
  | 'CONFIRMED'
  | 'COMPLETED';
export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface Subscription {
  subscriptionId: string;
  listingId: string;
  providerId: string;
  customerId: string;
  listingTitle?: string;
  listingAddress?: string;
  // Legacy display fields kept optional for UI compatibility
  qrData?: string;
  qrVerificationCode?: string;
  startTime?: string;
  endTime?: string;
  systemNumber?: string;
  refundAmount?: number;
  monthlyKwh: number;
  baseAmount: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
  providerEarnings: number;
  currentPeriod: string;
  startDate: string;
  nextBillingDate: string;
  subscriptionStatus: SubscriptionStatus;
  paymentStatus: PaymentStatus;
  cancellationReason?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubscriptionInput {
  listingId: string;
  monthlyKwh: number;
  startDate?: string;
}

export interface SubscriptionPayment {
  paymentId: string;
  subscriptionId: string;
  userId: string;
  amount: number;
  currency: string;
  period: string;
  status: PaymentStatus;
  provider: string;
  providerRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PriceBreakdown {
  monthlyKwh: number;
  ratePerKwh: number;
  baseAmount: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
  providerEarnings: number;
}

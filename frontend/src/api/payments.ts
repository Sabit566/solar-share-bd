import { apiClient } from './client';

export interface PaymentRecord {
  paymentId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'REFUNDED';
  providerRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentRequest {
  subscriptionId: string;
  amount: number;
  currency?: string;
}

export interface ConfirmPaymentRequest {
  providerRef: string;
}

export const paymentsApi = {
  /**
   * Create a payment record for a subscription (CUSTOMER)
   * POST /payments/create
   */
  async create(data: CreatePaymentRequest): Promise<PaymentRecord> {
    const res = await apiClient.post<PaymentRecord>('/payments/create', {
      subscriptionId: data.subscriptionId,
      amount: data.amount,
      currency: data.currency || 'BDT'
    });
    if (res && res.data) {
      return res.data;
    }
    throw new Error('Failed to initiate payment');
  },

  /**
   * Confirm/complete a payment (CUSTOMER)
   * POST /payments/{id}/confirm
   */
  async confirm(paymentId: string, data: ConfirmPaymentRequest): Promise<PaymentRecord> {
    const res = await apiClient.post<PaymentRecord>(`/payments/${paymentId}/confirm`, data);
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Failed to confirm payment '${paymentId}'`);
  },

  /**
   * List all payments for a subscription (newest first)
   * GET /payments/subscription/{subscriptionId}
   */
  async listBySubscription(subscriptionId: string): Promise<PaymentRecord[]> {
    const res = await apiClient.get<PaymentRecord[] | { items: PaymentRecord[] }>(
      `/payments/subscription/${subscriptionId}`
    );
    const d = res?.data;
    if (Array.isArray(d)) return d;
    if (d && Array.isArray((d as any).items)) return (d as any).items;
    return [];
  },

  /**
   * Get payment details
   * GET /payments/{id}
   */
  async getById(paymentId: string): Promise<PaymentRecord> {
    const res = await apiClient.get<PaymentRecord>(`/payments/${paymentId}`);
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Payment '${paymentId}' not found`);
  }
};

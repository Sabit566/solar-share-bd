import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { subscriptionsApi } from '../../api/subscriptions';
import { paymentsApi, PaymentRecord } from '../../api/payments';
import { reviewsApi } from '../../api/reviews';
import { Subscription, SubscriptionStatus } from '../../types/subscription';
import { QRDisplay } from '../../components/subscription/QRDisplay';
import { ErrorState } from '../../components/common/ErrorState';
import { Badge, BadgeVariant } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Calendar,
  Zap,
  QrCode,
  Star,
  Receipt,
  AlertCircle,
  Sun
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE: Record<SubscriptionStatus, BadgeVariant> = {
  ACTIVE: 'active',
  CONFIRMED: 'active',
  PENDING: 'pending',
  PAST_DUE: 'warning',
  CANCELLED: 'danger',
  DISPUTED: 'danger',
  COMPLETED: 'neutral'
};

export const MySubscriptionsPage: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [qrModalSubscription, setQrModalSubscription] = useState<Subscription | null>(null);
  const [cancelModalSubscription, setCancelModalSubscription] = useState<Subscription | null>(null);
  const [cancelReason, setCancelReason] = useState('Plans changed');
  const [reviewModalSubscription, setReviewModalSubscription] = useState<Subscription | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Payment history modal
  const [paymentModalSub, setPaymentModalSub] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  const { showToast } = useToast();

  const loadSubscriptions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await subscriptionsApi.list();
      setSubscriptions(res.items);
    } catch (e) {
      console.error(e);
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const handleOpenPayments = async (sub: Subscription) => {
    setPaymentModalSub(sub);
    setLoadingPayments(true);
    try {
      const list = await paymentsApi.listBySubscription(sub.subscriptionId);
      setPayments(list);
    } catch {
      setPayments([]);
      showToast('Could not load payment history', 'error');
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!cancelModalSubscription) return;
    try {
      await subscriptionsApi.cancel(cancelModalSubscription.subscriptionId, cancelReason);
      showToast('Subscription cancelled', 'success');
      setCancelModalSubscription(null);
      loadSubscriptions();
    } catch {
      showToast('Failed to cancel subscription', 'error');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModalSubscription) return;
    try {
      await reviewsApi.create({
        listingId: reviewModalSubscription.listingId,
        subscriptionId: reviewModalSubscription.subscriptionId,
        rating: reviewRating,
        comment: reviewComment
      });
      showToast('Review published! Thank you for your feedback.', 'success');
      setReviewModalSubscription(null);
      setReviewComment('');
    } catch {
      showToast('Failed to post review', 'error');
    }
  };

  const HIDDEN_STATUSES: SubscriptionStatus[] = ['PENDING', 'PAST_DUE'];
  const visibleSubscriptions = subscriptions.filter(
    (b) => !HIDDEN_STATUSES.includes(b.subscriptionStatus)
  );

  const filtered =
    statusFilter === 'ALL'
      ? visibleSubscriptions
      : visibleSubscriptions.filter((b) => b.subscriptionStatus === statusFilter);

  return (
    <DashboardLayout
      type="customer"
      title="My Solar Subscriptions"
      subtitle="Manage active kWh allocations, inspect payment history, view QR passes, and review providers."
    >
      <div className="space-y-6">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#E2E7DF]">
          {['ALL', 'ACTIVE', 'CANCELLED'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition shrink-0 ${
                statusFilter === tab
                  ? 'bg-[#0B2B22] text-white'
                  : 'text-[#4A5D55] hover:text-[#0F1F1A] hover:bg-[#EFF2EC]'
              }`}
            >
              {tab === 'ALL' ? 'All Plans' : tab.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Subscriptions List */}
        {error ? (
          <ErrorState
            error={error}
            onRetry={loadSubscriptions}
            title="Unable to load subscriptions"
          />
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 bg-white border border-[#E2E7DF] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Sun className="w-5 h-5" />}
            title="No subscriptions in this category"
            description="Browse verified solar arrays across Bangladesh to reserve your monthly kWh share."
            action={
              <Link to="/search" className="btn btn-primary btn-sm">
                Explore Solar Arrays
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((b) => (
              <div
                key={b.subscriptionId}
                className="bg-white rounded-xl border border-[#E2E7DF] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={STATUS_BADGE[b.subscriptionStatus] || 'neutral'} dot>
                      {b.subscriptionStatus}
                    </Badge>
                    <span className="text-[11px] text-[#72857D] font-mono">
                      ID: {b.subscriptionId}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0F1F1A]">
                    {b.listingTitle || 'Solar Array Subscription'}
                  </h3>
                  {b.listingAddress && (
                    <p className="text-xs text-[#4A5D55]">{b.listingAddress}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5D55] pt-1">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-600" />
                      <span className="font-mono font-bold text-[#0F1F1A]">
                        {b.monthlyKwh} kWh / mo
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#134E3A]" />
                      <span>
                        Next billing:{' '}
                        {new Date(b.nextBillingDate).toLocaleDateString('en-BD', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>

                    <div className="font-mono font-bold text-[#134E3A]">
                      ৳{b.totalAmount.toLocaleString('en-BD')} / mo
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E2E7DF] shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenPayments(b)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Receipt className="w-3.5 h-3.5 text-[#134E3A]" />
                    <span>Payments</span>
                  </button>

                  {(b.subscriptionStatus === 'CONFIRMED' || b.subscriptionStatus === 'ACTIVE') && (
                    <>
                      <button
                        type="button"
                        onClick={() => setQrModalSubscription(b)}
                        className="btn btn-primary btn-sm"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>QR Pass</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReviewModalSubscription(b)}
                        className="btn btn-secondary btn-sm"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        <span>Review</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCancelModalSubscription(b)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition"
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {b.subscriptionStatus === 'COMPLETED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setReviewModalSubscription(b)}
                        className="btn btn-secondary btn-sm"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        <span>Leave Review</span>
                      </button>
                      <Link to={`/solar/${b.listingId}`} className="btn btn-primary btn-sm">
                        Subscribe Again
                      </Link>
                    </>
                  )}

                  {b.subscriptionStatus === 'CANCELLED' && (
                    <span className="text-xs text-rose-700 font-semibold">
                      Cancelled{b.refundAmount ? ` · Refunded ৳${b.refundAmount}` : ''}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Pass Modal */}
      <Modal
        open={!!qrModalSubscription}
        onClose={() => setQrModalSubscription(null)}
        maxWidth="sm"
      >
        {qrModalSubscription && (
          <QRDisplay
            subscriptionId={qrModalSubscription.subscriptionId}
            verificationCode={
              qrModalSubscription.qrVerificationCode ||
              qrModalSubscription.subscriptionId.slice(-6).toUpperCase()
            }
            listingTitle={qrModalSubscription.listingTitle}
            listingAddress={qrModalSubscription.listingAddress}
            startTime={qrModalSubscription.nextBillingDate}
          />
        )}
      </Modal>

      {/* Payment History Modal */}
      <Modal
        open={!!paymentModalSub}
        onClose={() => setPaymentModalSub(null)}
        title="Payment History"
        subtitle={paymentModalSub?.listingTitle || paymentModalSub?.subscriptionId}
        maxWidth="md"
      >
        {loadingPayments ? (
          <div className="space-y-2 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="h-14 bg-[#F7F8F5] rounded-lg" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <p className="text-xs text-[#72857D] text-center py-6">
            No payment records found for this subscription yet.
          </p>
        ) : (
          <div className="divide-y divide-[#E2E7DF] text-xs">
            {payments.map((p) => (
              <div key={p.paymentId} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono font-semibold text-[#0F1F1A]">
                    ৳{p.amount.toLocaleString('en-BD')} {p.currency}
                  </p>
                  <p className="text-[11px] text-[#72857D]">
                    {new Date(p.createdAt).toLocaleDateString('en-BD', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}{' '}
                    · {p.paymentId}
                  </p>
                </div>
                <Badge
                  variant={
                    p.status === 'PAID'
                      ? 'active'
                      : p.status === 'FAILED'
                      ? 'danger'
                      : 'pending'
                  }
                >
                  {p.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Cancel Subscription Modal */}
      <Modal
        open={!!cancelModalSubscription}
        onClose={() => setCancelModalSubscription(null)}
        title="Cancel Solar Subscription"
        maxWidth="md"
      >
        {cancelModalSubscription && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                Cancelling{' '}
                <span className="font-bold">{cancelModalSubscription.listingTitle}</span> will
                release your {cancelModalSubscription.monthlyKwh} kWh/mo allocation back to the
                marketplace.
              </p>
            </div>

            <div>
              <label className="ss-label">Reason for cancellation</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="ss-input"
              >
                <option value="Plans changed">Plans changed / No longer needed</option>
                <option value="Found alternative solar">Switched to another solar array</option>
                <option value="Billing adjustment">Adjusting monthly kWh capacity</option>
                <option value="Moved to another district">Relocated to another district</option>
              </select>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalSubscription(null)}
                className="btn btn-secondary flex-1"
              >
                Keep Subscription
              </button>
              <button
                type="button"
                onClick={handleCancelSubscription}
                className="flex-1 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs rounded-[10px] transition"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Review Submission Modal */}
      <Modal
        open={!!reviewModalSubscription}
        onClose={() => setReviewModalSubscription(null)}
        title="Review Solar Provider"
        subtitle={reviewModalSubscription?.listingTitle}
        maxWidth="md"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div className="flex items-center justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewRating(star)}
                className="p-1 transition"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-[#CBD4C7]'
                  }`}
                />
              </button>
            ))}
          </div>

          <div>
            <label className="ss-label">Your Feedback</label>
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How reliable is the solar allocation and provider communication?"
              className="ss-input"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setReviewModalSubscription(null)}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1">
              Publish Review
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

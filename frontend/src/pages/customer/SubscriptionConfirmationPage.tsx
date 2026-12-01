import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { subscriptionsApi } from '../../api/subscriptions';
import { paymentsApi } from '../../api/payments';
import { Subscription } from '../../types/subscription';
import { QRDisplay } from '../../components/subscription/QRDisplay';
import { CheckCircle2, ArrowRight, ShieldCheck, MapPin, Zap, Calendar } from 'lucide-react';

export const SubscriptionConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        let sub = await subscriptionsApi.getById(id);

        if (sub.subscriptionStatus === 'PENDING' || sub.paymentStatus === 'PENDING') {
          const payments = await paymentsApi.listBySubscription(id);
          const pendingPayment = payments.find(
            (p) => p.status === 'PENDING' || p.status === 'PROCESSING'
          );
          if (pendingPayment) {
            if (!cancelled) setConfirming(true);
            try {
              await paymentsApi.confirm(pendingPayment.paymentId, {
                providerRef: pendingPayment.providerRef || ''
              });
            } catch (e) {
              console.error('Payment confirmation failed:', e);
            }
            sub = await subscriptionsApi.getById(id);
          }
        }

        if (!cancelled) setSubscription(sub);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setConfirming(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading || !subscription) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center">
        <div className="animate-pulse space-y-4">
          <div className="w-16 h-16 bg-[#E2E7DF] rounded-full mx-auto" />
          <div className="h-6 bg-[#E2E7DF] rounded w-1/3 mx-auto" />
          {confirming && (
            <p className="text-xs font-semibold text-[#134E3A]">Confirming your payment...</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F8F5] min-h-screen py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#0B2B22] text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="inline-block px-3 py-1 rounded-md bg-[#EFF2EC] text-[#134E3A] text-xs font-bold uppercase tracking-wider">
            {subscription.subscriptionStatus === 'ACTIVE'
              ? 'Subscription Active'
              : subscription.subscriptionStatus}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F1A] tracking-tight mt-2">
            Your solar allocation is active
          </h1>
          <p className="text-sm text-[#4A5D55] max-w-md mx-auto mt-1.5">
            Your monthly clean energy share at{' '}
            <span className="font-bold text-[#0F1F1A]">{subscription.listingTitle}</span> is
            verified and ready.
          </p>
        </div>

        {/* QR Access Pass Card */}
        <div className="mb-8 flex flex-col items-center">
          <QRDisplay
            subscriptionId={subscription.subscriptionId}
            verificationCode={
              subscription.qrVerificationCode ||
              subscription.subscriptionId.slice(-6).toUpperCase()
            }
            qrData={subscription.qrData || ''}
            listingTitle={subscription.listingTitle}
            listingAddress={subscription.listingAddress}
            startTime={subscription.nextBillingDate}
          />
          <button
            type="button"
            onClick={() => {
              const start = new Date(subscription.nextBillingDate);
              const end = new Date(start.getTime() + 60 * 60 * 1000);
              const formatDate = (d: Date) =>
                d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
              const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${formatDate(
                start
              )}\nDTEND:${formatDate(end)}\nSUMMARY:SolarShare Billing Renewal - ${
                subscription.listingTitle
              }\nDESCRIPTION:Monthly solar allocation (${subscription.monthlyKwh} kWh)\nEND:VEVENT\nEND:VCALENDAR`;
              const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `solarshare-${subscription.subscriptionId}.ics`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="mt-4 btn btn-secondary btn-sm"
          >
            Add Billing Reminder to Calendar
          </button>
        </div>

        {/* Subscription Details Card */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-6 space-y-4 mb-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#72857D]">
            Subscription Summary
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="flex items-start gap-3 p-3.5 bg-[#F7F8F5] rounded-xl border border-[#E2E7DF]">
              <Calendar className="w-4 h-4 text-[#134E3A] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#72857D] block text-[10px] font-bold uppercase tracking-wider">
                  Next Billing Date
                </span>
                <p className="font-bold text-[#0F1F1A] mt-0.5">
                  {new Date(subscription.nextBillingDate).toLocaleDateString('en-BD', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
                <p className="text-[11px] text-[#4A5D55] mt-0.5">Monthly recurring cycle</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F7F8F5] rounded-xl border border-[#E2E7DF]">
              <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[#72857D] block text-[10px] font-bold uppercase tracking-wider">
                  Monthly Energy Share
                </span>
                <p className="font-mono font-bold text-[#0F1F1A] mt-0.5">
                  {subscription.monthlyKwh} kWh / month
                </p>
                <p className="text-[11px] text-[#4A5D55] mt-0.5">Guaranteed allocation</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F7F8F5] rounded-xl border border-[#E2E7DF]">
              <MapPin className="w-4 h-4 text-[#134E3A] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#72857D] block text-[10px] font-bold uppercase tracking-wider">
                  Array Location
                </span>
                <p className="font-bold text-[#0F1F1A] mt-0.5 line-clamp-1">
                  {subscription.listingAddress || 'Bangladesh'}
                </p>
                <p className="text-[11px] text-[#4A5D55] mt-0.5">Verified installation</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F7F8F5] rounded-xl border border-[#E2E7DF]">
              <ShieldCheck className="w-4 h-4 text-[#134E3A] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#72857D] block text-[10px] font-bold uppercase tracking-wider">
                  Payment Status
                </span>
                <p className="font-mono font-bold text-[#134E3A] mt-0.5">
                  {subscription.paymentStatus === 'PAID'
                    ? `Paid ৳${subscription.totalAmount}`
                    : `Payment ${subscription.paymentStatus}`}
                </p>
                <p className="text-[11px] text-[#72857D] mt-0.5 font-mono">
                  Ref: {subscription.subscriptionId}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/customer/dashboard" className="btn btn-primary">
            <span>Go to Energy Hub</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/customer/subscriptions" className="btn btn-secondary">
            View All Subscriptions
          </Link>
        </div>
      </div>
    </div>
  );
};

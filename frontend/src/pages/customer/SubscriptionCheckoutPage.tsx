import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { solarApi } from '../../api/solar';
import { subscriptionsApi } from '../../api/subscriptions';
import { paymentsApi } from '../../api/payments';
import { ErrorState } from '../../components/common/ErrorState';
import { SolarListing } from '../../types/solar';
import { Subscription } from '../../types/subscription';
import { ChevronLeft, ShieldCheck, Lock, CreditCard, CheckCircle2, Zap } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';

export const SubscriptionCheckoutPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [listing, setListing] = useState<SolarListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [monthlyKwh, setMonthlyKwh] = useState(100);
  const [processing, setProcessing] = useState(false);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    solarApi
      .getById(id)
      .then((data) => {
        setListing(data);
        const suggested = Math.min(200, Math.max(50, Math.round((data.capacityKw || 5) * 40)));
        setMonthlyKwh(suggested);
      })
      .catch((err) => setError(err.message || 'Failed to load listing'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4 animate-pulse">
        <div className="h-8 w-40 bg-[#E2E7DF] rounded-lg" />
        <div className="h-64 bg-white border border-[#E2E7DF] rounded-xl" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <ErrorState message={error || 'Listing not found'} />
        <div className="text-center mt-4">
          <Link to="/search" className="text-[#134E3A] font-semibold hover:underline">
            Back to search
          </Link>
        </div>
      </div>
    );
  }

  const monthlyBase = listing.monthlyPrice ?? monthlyKwh * listing.pricePerKwh;
  const platformFee = Math.round(monthlyBase * 0.1 * 100) / 100;
  const total = Math.round((monthlyBase + platformFee) * 100) / 100;
  const maxShareable = Math.round((listing.capacityKw || 0) * 120);

  const handleSubscribe = async () => {
    if (!listing) return;
    setProcessing(true);
    try {
      const sub = await subscriptionsApi.create({
        listingId: listing.listingId,
        monthlyKwh
      });
      setSubscription(sub);
      await paymentsApi.create({ subscriptionId: sub.subscriptionId, amount: total });
      confetti({ particleCount: 70, spread: 55, origin: { y: 0.65 } });
      showToast('Subscription created! Activating your digital pass.', 'success');
      navigate(`/subscription/${sub.subscriptionId}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to create subscription', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="bg-[#F7F8F5] min-h-screen py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Link
          to={`/solar/${listing.listingId}`}
          className="inline-flex items-center text-sm font-semibold text-[#4A5D55] hover:text-[#0B2B22] mb-6"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Back to solar array
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-[#0F1F1A] tracking-tight">
                Subscribe to Solar Energy
              </h1>
              <p className="text-sm text-[#4A5D55] mt-1">{listing.title}</p>
            </div>

            <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-amber-600" />
                <h2 className="font-bold text-[#0F1F1A] text-sm">
                  Configure Monthly Energy Share
                </h2>
              </div>

              <div className="mb-5">
                <div className="flex justify-between text-sm text-[#4A5D55] mb-2">
                  <span>Selected allocation</span>
                  <span className="font-mono font-bold text-[#0F1F1A]">
                    {monthlyKwh} kWh / month
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={Math.max(50, maxShareable)}
                  step={10}
                  value={monthlyKwh}
                  onChange={(e) => setMonthlyKwh(Number(e.target.value))}
                  className="w-full accent-[#0B2B22]"
                />
                <div className="flex justify-between text-xs text-[#72857D] mt-1">
                  <span>10 kWh</span>
                  <span>Up to ~{maxShareable} kWh capacity</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="bg-[#F7F8F5] border border-[#E2E7DF] rounded-lg p-3">
                  <div className="text-[#72857D]">Array Size</div>
                  <div className="font-bold font-mono text-[#0F1F1A] mt-0.5">
                    {listing.capacityKw} kW
                  </div>
                </div>
                <div className="bg-[#F7F8F5] border border-[#E2E7DF] rounded-lg p-3">
                  <div className="text-[#72857D]">Unit Rate</div>
                  <div className="font-bold font-mono text-[#0F1F1A] mt-0.5">
                    ৳{listing.pricePerKwh}/kWh
                  </div>
                </div>
                <div className="bg-[#F7F8F5] border border-[#E2E7DF] rounded-lg p-3">
                  <div className="text-[#72857D]">Billing</div>
                  <div className="font-bold text-[#0F1F1A] mt-0.5">Monthly</div>
                </div>
              </div>
            </div>

            <div className="bg-[#EFF2EC] border border-[#CBD4C7] rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#134E3A] mt-0.5 shrink-0" />
              <div className="text-xs text-[#0F1F1A] leading-relaxed">
                <p className="font-bold">Flexible Monthly Billing</p>
                <p className="text-[#4A5D55] mt-0.5">
                  Billed once per month in BDT. Cancel anytime according to the array&apos;s{' '}
                  {listing.cancellationPolicy.toLowerCase()} policy.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-[#E2E7DF] p-6 sticky top-24">
              <h2 className="font-bold text-[#0F1F1A] text-sm uppercase tracking-wider mb-4">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#4A5D55]">Energy share</span>
                  <span className="font-mono font-semibold text-[#0F1F1A]">{monthlyKwh} kWh/mo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A5D55]">Energy charges</span>
                  <span className="font-mono">৳{monthlyBase.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A5D55]">Platform fee (10%)</span>
                  <span className="font-mono">৳{platformFee.toFixed(2)}</span>
                </div>
                <div className="border-t border-[#E2E7DF] pt-3 flex justify-between font-bold text-base text-[#0F1F1A]">
                  <span>Monthly total</span>
                  <span className="font-mono text-[#134E3A]">৳{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubscribe}
                disabled={processing}
                className="btn btn-primary w-full mt-6"
              >
                {processing ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Subscribe &amp; Activate</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-[#72857D] text-center mt-3 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" /> Encrypted billing via SolarShare BD
              </p>
              {subscription && (
                <p className="text-xs text-[#134E3A] text-center mt-2 flex items-center justify-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Subscription {subscription.subscriptionId} created
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCheckoutPage;

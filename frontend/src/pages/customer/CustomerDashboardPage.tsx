import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { customerApi } from '../../api/customer';
import { solarApi } from '../../api/solar';
import { CustomerDashboardStats } from '../../types/api';
import { QRDisplay } from '../../components/subscription/QRDisplay';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { BarChart, DonutChart } from '../../components/ui/EnergyChart';
import {
  Sun,
  MapPin,
  QrCode,
  Heart,
  Navigation,
  Zap,
  CreditCard,
  Compass
} from 'lucide-react';

export const CustomerDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<CustomerDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedQRSubscription, setSelectedQRSubscription] = useState<any | null>(null);
  const [activeCoords, setActiveCoords] = useState<{ lat?: number; lng?: number }>({});

  useEffect(() => {
    customerApi
      .getDashboard()
      .then((data) => {
        setStats(data);
        const activeSub = data.activeSubscription;
        if (activeSub?.listingId) {
          solarApi
            .getById(activeSub.listingId)
            .then((listing) =>
              setActiveCoords({ lat: listing.latitude, lng: listing.longitude })
            )
            .catch(() => setActiveCoords({}));
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <DashboardLayout type="customer" title="Energy Hub">
        <div className="space-y-5 animate-pulse">
          <div className="h-44 bg-white border border-[#E2E7DF] rounded-xl" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 bg-white border border-[#E2E7DF] rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const activeSubs = stats.activeSubscriptions || [];
  const pastDueSubs = stats.pastDueSubscriptions || [];
  const totalKwh = activeSubs.reduce((sum, s) => sum + (s.monthlyKwh || 0), 0);
  const monthlySpend = activeSubs.reduce((sum, s) => sum + (s.totalAmount || 0), 0);

  const chartSubs = (activeSubs.length > 0 ? activeSubs : stats.recentSubscriptions || []).slice(0, 6);
  const barData = chartSubs.map((s) => ({
    label: (s.listingTitle || 'Solar Array').slice(0, 12),
    sublabel: `${s.monthlyKwh || 0} kWh`,
    value: s.monthlyKwh || 0,
    color: s.subscriptionStatus === 'ACTIVE' ? '#134E3A' : '#D97706'
  }));

  const donutSegments = [
    { label: 'Active', value: activeSubs.length, color: '#134E3A' },
    { label: 'Past Due', value: pastDueSubs.length, color: '#D97706' },
    { label: 'Cancelled', value: stats.cancelledSubscriptions || 0, color: '#CBD4C7' }
  ];

  return (
    <DashboardLayout
      type="customer"
      title="Subscriber Energy Hub"
      subtitle="Monitor your monthly solar kWh allocations, upcoming billing, and digital verification passes."
      action={
        <Link to="/search" className="btn btn-primary btn-sm">
          <Compass className="w-3.5 h-3.5" />
          <span>Browse Solar Arrays</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Active Subscription Banners */}
        {activeSubs.length > 0 ? (
          <div className="space-y-4">
            {activeSubs.map((sub) => (
          <div
            key={sub.subscriptionId}
            className="bg-[#0B2B22] text-white rounded-2xl border border-[#1E6B52] p-6 sm:p-7 ss-grid-bg-dark"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#134E3A] border border-[#1E6B52] text-emerald-200 text-xs font-semibold mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Active Solar Allocation</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {sub.listingTitle || 'Solar Array Subscription'}
                </h2>
                <p className="text-xs text-[#B8C7BF] flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{sub.listingAddress || 'Bangladesh'}</span>
                </p>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs mt-5 pt-4 border-t border-[#1E6B52]">
                  <div>
                    <span className="text-[#8DA399] block text-[10px] uppercase tracking-wider">
                      Monthly Share
                    </span>
                    <span className="font-mono font-bold text-amber-400 text-sm">
                      {sub.monthlyKwh} kWh
                    </span>
                  </div>
                  <div>
                    <span className="text-[#8DA399] block text-[10px] uppercase tracking-wider">
                      Next Billing
                    </span>
                    <span className="font-semibold text-white">
                      {sub.nextBillingDate
                        ? new Date(sub.nextBillingDate).toLocaleDateString('en-BD', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })
                        : 'Monthly'}
                    </span>
                  </div>
                  {sub.qrVerificationCode && (
                    <div>
                      <span className="text-[#8DA399] block text-[10px] uppercase tracking-wider">
                        Verification PIN
                      </span>
                      <span className="font-mono font-bold text-emerald-300 tracking-wider">
                        {sub.qrVerificationCode}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedQRSubscription(sub)}
                  className="btn btn-accent"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Display QR Pass</span>
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    sub.listingAddress || `${activeCoords.lat ?? 23.8103},${activeCoords.lng ?? 90.4125}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn bg-[#134E3A] text-white border border-[#1E6B52] hover:bg-[#19634A]"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Array Location</span>
                </a>
              </div>
            </div>
          </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#0B2B22] text-white rounded-2xl border border-[#1E6B52] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ss-grid-bg-dark">
            <div>
              <h2 className="text-lg font-bold">No Active Solar Subscription</h2>
              <p className="text-xs text-[#B8C7BF] mt-1 max-w-lg">
                Subscribe to a verified rooftop or community solar array in your district to start
                receiving monthly clean energy allocations.
              </p>
            </div>
            <Link to="/search" className="btn btn-accent shrink-0">
              <Sun className="w-4 h-4" />
              <span>Explore Solar Arrays</span>
            </Link>
          </div>
        )}

        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Active Plans"
            value={activeSubs.length}
            subtext={`${stats.totalSubscriptions} total subscriptions`}
            icon={<Sun className="w-4 h-4" />}
            accent="forest"
          />
          <StatCard
            label="Monthly Allocation"
            value={`${totalKwh} kWh`}
            subtext="Reserved clean energy"
            icon={<Zap className="w-4 h-4" />}
            accent="solar"
          />
          <StatCard
            label="Monthly Billing"
            value={`৳${monthlySpend.toLocaleString('en-BD')}`}
            subtext={`${(stats.upcomingBilling || []).length} upcoming invoices`}
            icon={<CreditCard className="w-4 h-4" />}
            accent="emerald"
          />
          <StatCard
            label="Saved Arrays"
            value={stats.favoriteCount ?? 0}
            subtext={
              <Link to="/customer/favorites" className="text-[#134E3A] font-semibold hover:underline">
                View saved arrays &rarr;
              </Link>
            }
            icon={<Heart className="w-4 h-4" />}
            accent="neutral"
          />
        </div>

        {/* Data Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E2E7DF] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F1F1A]">Energy Allocation by Array</h3>
                <p className="text-xs text-[#4A5D55]">Monthly kWh reserved across your subscriptions</p>
              </div>
              <span className="text-[11px] font-mono font-semibold text-[#134E3A] bg-[#EFF2EC] px-2 py-0.5 rounded">
                kWh / mo
              </span>
            </div>
            <BarChart
              data={barData}
              emptyText="Subscribe to a solar array to visualize your kWh allocation."
            />
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2E7DF] rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-[#0F1F1A]">Subscription Breakdown</h3>
              <p className="text-xs text-[#4A5D55]">Status across all your plans</p>
            </div>
            <DonutChart
              segments={donutSegments}
              centerValue={stats.totalSubscriptions}
              centerLabel="Total Plans"
            />
          </div>
        </div>

        {/* Recent Subscriptions */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
          <h3 className="font-bold text-[#0F1F1A] text-sm mb-4">Subscription History</h3>
          {(stats.recentSubscriptions || []).length === 0 ? (
            <p className="text-xs text-[#72857D] py-4 text-center">
              No subscription history recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E7DF] text-xs">
              {(stats.recentSubscriptions || []).map((b: any) => (
                <div
                  key={b.subscriptionId}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-semibold text-[#0F1F1A]">
                      {b.listingTitle || 'Solar Installation'}
                    </h4>
                    <span className="text-[11px] text-[#72857D] font-mono">
                      {b.monthlyKwh} kWh · ৳{b.totalAmount ?? b.amount ?? 0} ·{' '}
                      {b.nextBillingDate
                        ? new Date(b.nextBillingDate).toLocaleDateString('en-BD', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })
                        : '—'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        b.subscriptionStatus === 'ACTIVE'
                          ? 'active'
                          : b.subscriptionStatus === 'CANCELLED'
                          ? 'danger'
                          : 'neutral'
                      }
                    >
                      {b.subscriptionStatus}
                    </Badge>
                    <Link
                      to={`/solar/${b.listingId}`}
                      className="px-3 py-1 rounded-lg border border-[#CBD4C7] text-xs font-semibold text-[#0F1F1A] hover:bg-[#EFF2EC] transition"
                    >
                      View Array
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Pass Modal */}
      <Modal
        open={!!selectedQRSubscription}
        onClose={() => setSelectedQRSubscription(null)}
        maxWidth="sm"
      >
        {selectedQRSubscription && (
          <QRDisplay
            subscriptionId={selectedQRSubscription.subscriptionId}
            verificationCode={
              selectedQRSubscription.qrVerificationCode ||
              selectedQRSubscription.subscriptionId.slice(-6).toUpperCase()
            }
            listingTitle={selectedQRSubscription.listingTitle}
            listingAddress={selectedQRSubscription.listingAddress}
            startTime={selectedQRSubscription.nextBillingDate}
          />
        )}
      </Modal>
    </DashboardLayout>
  );
};

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { providerApi } from '../../api/provider';
import { ProviderDashboardStats } from '../../types/api';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import { BarChart, CapacityBar } from '../../components/ui/EnergyChart';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  Layers,
  Star,
  PlusCircle,
  MessageSquare,
  Sun,
  Wallet,
  Zap
} from 'lucide-react';

export const ProviderDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<ProviderDashboardStats | null>(null);
  const [listingsSummary, setListingsSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      providerApi.getDashboard(),
      providerApi.getListingsSummary().catch(() => [])
    ])
      .then(([dash, summary]) => {
        setStats(dash);
        setListingsSummary(summary);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <DashboardLayout type="provider" title="Provider Grid Console">
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 bg-white border border-[#E2E7DF] rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const totalSharedKwh = (stats.recentSubscriptions || []).reduce(
    (sum: number, s: any) => sum + (s.monthlyKwh || 0),
    0
  );

  const revenueChartData = (stats.recentSubscriptions || [])
    .slice(0, 6)
    .map((s: any) => ({
      label: `Sub ${String(s.subscriptionId || '').slice(-4).toUpperCase()}`,
      sublabel: `${s.monthlyKwh || 0} kWh`,
      value: s.providerEarnings ?? Math.round((s.totalAmount || 0) * 0.9),
      color: '#134E3A'
    }));

  return (
    <DashboardLayout
      type="provider"
      title="Provider Grid Console"
      subtitle="Monitor your solar arrays, shared kWh allocations, subscriber activity, and monthly earnings."
      action={
        <Link to="/provider/create" className="btn btn-primary btn-sm">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Solar Array</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Active Arrays"
            value={`${stats.activeListings || 0} / ${stats.totalListings || 0}`}
            subtext={
              <Link to="/provider/listings" className="text-[#134E3A] font-semibold hover:underline">
                Manage arrays &rarr;
              </Link>
            }
            icon={<Layers className="w-4 h-4" />}
            accent="forest"
          />

          <StatCard
            label="Total Earnings"
            value={`৳${(stats.totalEarnings || 0).toLocaleString('en-BD')}`}
            subtext={`৳${(stats.pendingEarnings || 0).toLocaleString('en-BD')} pending payout`}
            icon={<Wallet className="w-4 h-4" />}
            accent="emerald"
          />

          <StatCard
            label="Active Subscribers"
            value={stats.activeSubscriptions || 0}
            subtext={`${stats.totalSubscriptions || 0} total subscriptions`}
            icon={<Zap className="w-4 h-4" />}
            accent="solar"
          />

          <StatCard
            label="Provider Rating"
            value={stats.averageRating ? stats.averageRating.toFixed(1) : '—'}
            subtext="Verified subscriber feedback"
            icon={<Star className="w-4 h-4" />}
            accent="neutral"
          />
        </div>

        {/* Analytics & Capacity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E2E7DF] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F1F1A]">Recent Earnings by Subscription</h3>
                <p className="text-xs text-[#4A5D55]">Net 90% provider share per monthly cycle (BDT)</p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#134E3A] bg-[#EFF2EC] px-2 py-0.5 rounded">
                ৳ BDT
              </span>
            </div>
            <BarChart
              data={revenueChartData}
              unit="৳"
              emptyText="Subscriber earnings will appear once customers subscribe to your arrays."
            />
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2E7DF] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0F1F1A]">Array Capacity &amp; Sharing</h3>
              <p className="text-xs text-[#4A5D55] mt-0.5 mb-5">
                Active listings and recent shared kWh allocation
              </p>

              <div className="space-y-4">
                <CapacityBar
                  label="Active Solar Listings"
                  used={stats.activeListings || 0}
                  total={Math.max(stats.totalListings || 1, 1)}
                  unit="arrays"
                />

                <div className="p-4 rounded-xl bg-[#F7F8F5] border border-[#E2E7DF]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4A5D55] font-medium">Recent Shared Volume</span>
                    <span className="font-mono font-bold text-[#0F1F1A]">
                      {totalSharedKwh.toLocaleString('en-BD')} kWh
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-2">
                    <span className="text-[#4A5D55] font-medium">Listed Arrays</span>
                    <span className="font-mono font-bold text-[#134E3A]">
                      {listingsSummary.length || stats.totalListings || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E2E7DF] flex items-center justify-between text-xs">
              <span className="text-[#4A5D55]">Past-due / cancelled</span>
              <span className="font-mono font-semibold text-[#0F1F1A]">
                {stats.pastDueSubscriptions || 0} due · {stats.cancelledSubscriptions || 0} cancelled
              </span>
            </div>
          </div>
        </div>

        {/* Recent Subscriptions Table */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E7DF] flex items-center justify-between">
            <h3 className="font-bold text-[#0F1F1A] text-sm">Recent Subscriber Activity</h3>
            <span className="text-xs text-[#72857D]">
              {(stats.recentSubscriptions || []).length} records
            </span>
          </div>

          {(stats.recentSubscriptions || []).length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Sun className="w-5 h-5" />}
                title="No subscriber activity yet"
                description="Once customers subscribe to your solar arrays, their allocations and billing status will appear here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E7DF] bg-[#F7F8F5] text-[#4A5D55] uppercase text-[11px] tracking-wider">
                    <th className="px-6 py-3 font-bold">Subscriber</th>
                    <th className="px-6 py-3 font-bold">Array</th>
                    <th className="px-6 py-3 font-bold">Allocation</th>
                    <th className="px-6 py-3 font-bold">Next Billing</th>
                    <th className="px-6 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E7DF]">
                  {stats.recentSubscriptions.map((b: any) => (
                    <tr key={b.subscriptionId} className="hover:bg-[#F7F8F5] transition">
                      <td className="px-6 py-3.5 font-semibold text-[#0F1F1A]" title={b.customerId}>
                        Subscriber {b.customerId.split('_').pop()?.toUpperCase() || 'NA'}
                      </td>
                      <td className="px-6 py-3.5 text-[#4A5D55]" title={b.listingId}>
                        {b.listingTitle || `Array ${b.listingId.split('_').pop()?.toUpperCase() || 'NA'}`}
                      </td>
                      <td className="px-6 py-3.5 font-mono font-semibold text-[#0F1F1A]">
                        {b.monthlyKwh || 0} kWh
                      </td>
                      <td className="px-6 py-3.5 text-[#4A5D55] tabular-nums">
                        {b.nextBillingDate || b.startDate
                          ? new Date(b.nextBillingDate || b.startDate).toLocaleDateString('en-BD', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })
                          : '—'}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            b.subscriptionStatus === 'ACTIVE'
                              ? 'active'
                              : b.subscriptionStatus === 'CANCELLED'
                              ? 'danger'
                              : 'pending'
                          }
                          dot
                        >
                          {b.subscriptionStatus}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Provider Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/provider/listings"
            className="p-5 bg-white rounded-xl border border-[#E2E7DF] hover:border-[#CBD4C7] transition block group"
          >
            <Sun className="w-5 h-5 text-[#134E3A] mb-2.5" />
            <h4 className="font-bold text-[#0F1F1A] text-sm group-hover:text-[#134E3A]">
              Manage Solar Arrays
            </h4>
            <p className="text-xs text-[#4A5D55] mt-1">
              Toggle availability, review capacity, or remove inactive installations.
            </p>
          </Link>

          <Link
            to="/customer/messages"
            className="p-5 bg-white rounded-xl border border-[#E2E7DF] hover:border-[#CBD4C7] transition block group"
          >
            <MessageSquare className="w-5 h-5 text-amber-600 mb-2.5" />
            <h4 className="font-bold text-[#0F1F1A] text-sm group-hover:text-[#134E3A]">
              Subscriber Inquiries
            </h4>
            <p className="text-xs text-[#4A5D55] mt-1">
              Respond directly to customer questions about your solar systems.
            </p>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

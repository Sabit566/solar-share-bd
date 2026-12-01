import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { AdminAnalytics } from '../../types/api';
import { Subscription } from '../../types/subscription';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import { DonutChart, CapacityBar } from '../../components/ui/EnergyChart';
import {
  Users,
  Building2,
  TrendingUp,
  Calendar,
  Star,
  DollarSign,
  ShieldAlert,
  Activity,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { role } = useAuth();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [recentSubs, setRecentSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getAnalytics(),
      adminApi.getSubscriptions({ limit: 6 }).catch(() => [])
    ])
      .then(([data, subs]) => {
        setAnalytics(data);
        setRecentSubs(subs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F5]">
        <div className="text-center p-8 bg-white border border-[#E2E7DF] rounded-2xl max-w-sm">
          <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-[#0F1F1A]">Access Denied</h1>
          <p className="text-xs text-[#4A5D55] mt-1.5">
            Administrator privileges are required to access the Operations Center.
          </p>
          <Link to="/" className="btn btn-primary btn-sm mt-5">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const userSegments = [
    {
      label: 'Subscribers',
      value: analytics?.totalCustomers || 0,
      color: '#134E3A'
    },
    {
      label: 'Solar Providers',
      value: analytics?.totalProviders || 0,
      color: '#D97706'
    }
  ];

  return (
    <DashboardLayout
      type="admin"
      title="Operations Control Center"
      subtitle="Real-time telemetry for SolarShare Bangladesh — users, arrays, subscriptions, and platform revenue."
    >
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-28 bg-white border border-[#E2E7DF] rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stat Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              label="Total Users"
              value={(analytics?.totalUsers || 0).toLocaleString('en-BD')}
              subtext={`${analytics?.totalCustomers || 0} subscribers · ${analytics?.totalProviders || 0} providers`}
              icon={<Users className="w-4 h-4" />}
              accent="forest"
            />
            <StatCard
              label="Active Arrays"
              value={analytics?.activeListings || 0}
              subtext={`${analytics?.totalListings || 0} total listed arrays`}
              icon={<Building2 className="w-4 h-4" />}
              accent="emerald"
            />
            <StatCard
              label="Total Subscriptions"
              value={(analytics?.totalSubscriptions || 0).toLocaleString('en-BD')}
              subtext={`${analytics?.subscriptionsToday || 0} created today`}
              icon={<Calendar className="w-4 h-4" />}
              accent="solar"
            />
            <StatCard
              label="Platform Revenue (10%)"
              value={`৳${(analytics?.platformEarnings || 0).toLocaleString('en-BD')}`}
              subtext={`৳${(analytics?.revenueToday || 0).toLocaleString('en-BD')} today`}
              icon={<DollarSign className="w-4 h-4" />}
              accent="forest"
            />
            <StatCard
              label="Gross Volume (GMV)"
              value={`৳${(analytics?.totalRevenue || 0).toLocaleString('en-BD')}`}
              subtext="Total processed volume"
              icon={<TrendingUp className="w-4 h-4" />}
              accent="emerald"
            />
            <StatCard
              label="Platform Avg Rating"
              value={analytics?.averageRating ? analytics.averageRating.toFixed(1) : '—'}
              subtext="Across verified arrays"
              icon={<Star className="w-4 h-4" />}
              accent="neutral"
            />
          </div>

          {/* Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-[#E2E7DF] rounded-xl p-6">
              <h3 className="text-sm font-bold text-[#0F1F1A] mb-1">User Role Distribution</h3>
              <p className="text-xs text-[#4A5D55] mb-5">
                Subscribers vs solar array providers
              </p>
              <DonutChart
                segments={userSegments}
                centerValue={analytics?.totalUsers || 0}
                centerLabel="Accounts"
              />
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E2E7DF] rounded-xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F1F1A] mb-1">Marketplace Utilization</h3>
                <p className="text-xs text-[#4A5D55] mb-5">
                  Active solar arrays and platform service health
                </p>

                <div className="space-y-4">
                  <CapacityBar
                    label="Active Solar Listings"
                    used={analytics?.activeListings || 0}
                    total={Math.max(analytics?.totalListings || 1, 1)}
                    unit="arrays"
                  />

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {[
                      { name: 'Express API', mode: 'Online' },
                      { name: 'SQLite Store', mode: 'Connected' }
                    ].map((svc) => (
                      <div
                        key={svc.name}
                        className="bg-[#EFF2EC] rounded-xl p-3 border border-[#CBD4C7]"
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          <span className="text-[10px] font-bold uppercase text-[#134E3A]">
                            {svc.mode}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#0F1F1A]">{svc.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Subscriptions Table */}
          <div className="bg-white rounded-xl border border-[#E2E7DF] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E7DF] flex items-center justify-between">
              <h3 className="font-bold text-[#0F1F1A] text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#134E3A]" />
                Recent Platform Subscriptions
              </h3>
              <span className="text-xs text-[#72857D]">{recentSubs.length} latest</span>
            </div>

            {recentSubs.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#72857D]">
                No subscriptions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E7DF] bg-[#F7F8F5] text-[#4A5D55] uppercase text-[11px] tracking-wider">
                      <th className="px-6 py-3 font-bold">Subscription ID</th>
                      <th className="px-6 py-3 font-bold">Allocation</th>
                      <th className="px-6 py-3 font-bold">Total (BDT)</th>
                      <th className="px-6 py-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E7DF]">
                    {recentSubs.map((sub) => (
                      <tr key={sub.subscriptionId} className="hover:bg-[#F7F8F5]">
                        <td className="px-6 py-3.5 font-mono text-[#0F1F1A]">
                          {sub.subscriptionId}
                        </td>
                        <td className="px-6 py-3.5 font-mono font-semibold text-[#0F1F1A]">
                          {sub.monthlyKwh} kWh/mo
                        </td>
                        <td className="px-6 py-3.5 font-mono font-semibold text-[#134E3A]">
                          ৳{sub.totalAmount.toLocaleString('en-BD')}
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge
                            variant={
                              sub.subscriptionStatus === 'ACTIVE'
                                ? 'active'
                                : sub.subscriptionStatus === 'CANCELLED'
                                ? 'danger'
                                : 'pending'
                            }
                            dot
                          >
                            {sub.subscriptionStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Management Links */}
          <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
            <h3 className="font-bold text-[#0F1F1A] text-sm mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#134E3A]" />
              Platform Management
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  label: 'User & Role Management',
                  desc: 'Inspect subscribers, solar providers, and account statuses',
                  to: '/admin/users',
                  icon: Users
                },
                {
                  label: 'Solar Listings Moderation',
                  desc: 'Review, approve, or deactivate solar array listings',
                  to: '/admin/listings',
                  icon: Building2
                }
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center justify-between p-4 rounded-xl border border-[#E2E7DF] hover:border-[#0B2B22] hover:bg-[#F7F8F5] transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#EFF2EC] text-[#134E3A] flex items-center justify-center">
                      <link.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#0F1F1A]">{link.label}</p>
                      <p className="text-[11px] text-[#4A5D55]">{link.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#72857D] group-hover:text-[#0B2B22] transition" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

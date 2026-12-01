import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { solarApi } from '../../api/solar';
import { SolarListing } from '../../types/solar';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/ui/Badge';
import {
  Building2,
  Search,
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye
} from 'lucide-react';

export const AdminListingsPage: React.FC = () => {
  const [listings, setListings] = useState<SolarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    adminApi
      .getListings()
      .then(setListings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = listings.filter(
    (l) =>
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.area.toLowerCase().includes(search.toLowerCase()) ||
      l.address.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatusChange = async (
    listingId: string,
    title: string,
    nextStatus: 'ACTIVE' | 'INACTIVE'
  ) => {
    try {
      await solarApi.updateStatus(listingId, nextStatus);
      setListings((prev) =>
        prev.map((l) => (l.listingId === listingId ? { ...l, status: nextStatus } : l))
      );
      showToast(
        `"${title}" is now ${nextStatus === 'ACTIVE' ? 'active' : 'inactive'}`,
        nextStatus === 'ACTIVE' ? 'success' : 'info'
      );
    } catch {
      showToast('Failed to update listing status', 'error');
    }
  };

  return (
    <DashboardLayout
      type="admin"
      title="Solar Listings Moderation"
      subtitle="Inspect, approve, or deactivate solar array listings across Bangladesh."
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
            <input
              type="text"
              placeholder="Search listings by title, district, or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ss-input !pl-9 !py-2"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E7DF] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E7DF]">
            <h3 className="font-bold text-[#0F1F1A] text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#134E3A]" />
              All Solar Listings ({filtered.length})
            </h3>
          </div>

          {loading ? (
            <div className="p-6 space-y-3 animate-pulse">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-14 bg-[#F7F8F5] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E7DF] bg-[#F7F8F5] text-[#4A5D55] uppercase text-[11px] tracking-wider">
                    <th className="px-6 py-3 font-bold">Solar Array</th>
                    <th className="px-6 py-3 font-bold">District</th>
                    <th className="px-6 py-3 font-bold">Capacity &amp; Rate</th>
                    <th className="px-6 py-3 font-bold">Rating</th>
                    <th className="px-6 py-3 font-bold">Status</th>
                    <th className="px-6 py-3 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E7DF]">
                  {filtered.map((listing) => (
                    <tr key={listing.listingId} className="hover:bg-[#F7F8F5] transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-[#0F1F1A] max-w-[200px] truncate">
                          {listing.title}
                        </p>
                        <p className="text-[#4A5D55] text-[11px] truncate max-w-[200px]">
                          {listing.address}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-[#4A5D55]">
                          <MapPin className="w-3 h-3 text-[#134E3A]" />
                          <span>{listing.area}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono">
                        <span className="font-bold text-[#0F1F1A]">{listing.capacityKw} kW</span>
                        <span className="text-[#72857D]"> · </span>
                        <span className="font-semibold text-[#134E3A]">
                          ৳{listing.pricePerKwh}/kWh
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="font-bold">{listing.rating}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            listing.status === 'ACTIVE'
                              ? 'active'
                              : listing.status === 'SUSPENDED'
                              ? 'danger'
                              : 'neutral'
                          }
                          dot
                        >
                          {listing.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/solar/${listing.listingId}`}
                            className="p-1.5 rounded-lg bg-[#EFF2EC] text-[#134E3A] hover:bg-[#CBD4C7] transition"
                            title="View listing"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          {listing.status !== 'ACTIVE' ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(listing.listingId, listing.title, 'ACTIVE')
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Activate
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(listing.listingId, listing.title, 'INACTIVE')
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition"
                            >
                              <XCircle className="w-3 h-3" />
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="p-12 text-center text-[#72857D] text-xs">
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-[#CBD4C7]" />
                  No listings found.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

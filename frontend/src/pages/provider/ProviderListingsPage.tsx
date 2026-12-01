import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { solarApi } from '../../api/solar';
import { apiClient } from '../../api/client';
import { SolarListing } from '../../types/solar';
import { PriceDisplay } from '../../components/common/PriceDisplay';
import { Rating } from '../../components/common/Rating';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { PhotoManager } from '../../components/solar/PhotoManager';
import { PlusCircle, Power, Trash2, Eye, MapPin, Sun, Image as ImageIcon } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ProviderListingsPage: React.FC = () => {
  const [listings, setListings] = useState<SolarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [photoEditListing, setPhotoEditListing] = useState<SolarListing | null>(null);
  const [draftPhotos, setDraftPhotos] = useState<string[]>([]);
  const [savingPhotos, setSavingPhotos] = useState(false);
  const { showToast } = useToast();

  const loadListings = async () => {
    setLoading(true);
    try {
      const summaryRes = await apiClient.get<any>('/provider/listings-summary');
      const data = summaryRes.data || summaryRes;
      const items = Array.isArray(data.items) ? data.items : Array.isArray(data) ? data : [];

      const results = await Promise.allSettled(
        items.map((item: any) => solarApi.getById(item.listingId))
      );
      setListings(
        results
          .filter((r): r is PromiseFulfilledResult<SolarListing> => r.status === 'fulfilled')
          .map((r) => r.value)
      );
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleToggleStatus = async (listing: SolarListing) => {
    const nextStatus = listing.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await solarApi.updateStatus(listing.listingId, nextStatus);
      setListings((prev) =>
        prev.map((l) => (l.listingId === listing.listingId ? { ...l, status: nextStatus } : l))
      );
      showToast(`Array is now ${nextStatus.toLowerCase()}`, 'info');
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const openPhotoManager = (listing: SolarListing) => {
    setPhotoEditListing(listing);
    setDraftPhotos(Array.isArray(listing.photos) ? [...listing.photos] : []);
  };

  const handleSavePhotos = async () => {
    if (!photoEditListing) return;
    setSavingPhotos(true);
    try {
      const updated = await solarApi.update(photoEditListing.listingId, {
        photos: draftPhotos
      });
      setListings((prev) =>
        prev.map((l) =>
          l.listingId === photoEditListing.listingId ? { ...l, photos: updated.photos } : l
        )
      );
      showToast('Installation photos saved to database', 'success');
      setPhotoEditListing(null);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save installation photos', 'error');
    } finally {
      setSavingPhotos(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await solarApi.delete(deleteId);
      showToast('Solar array removed', 'info');
      setDeleteId(null);
      loadListings();
    } catch {
      showToast('Failed to remove listing', 'error');
    }
  };

  return (
    <DashboardLayout
      type="provider"
      title="My Solar Arrays"
      subtitle="Manage your rooftop, ground-mount, and community solar installations across Bangladesh."
      action={
        <Link to="/provider/create" className="btn btn-primary btn-sm">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Solar Array</span>
        </Link>
      }
    >
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 bg-white border border-[#E2E7DF] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<Sun className="w-5 h-5" />}
            title="No solar arrays listed yet"
            description="Publish your first solar installation to start sharing surplus kWh with subscribers."
            action={
              <Link to="/provider/create" className="btn btn-primary btn-sm">
                List Solar Array
              </Link>
            }
          />
        ) : (
          listings.map((l) => (
            <div
              key={l.listingId}
              className="bg-white rounded-xl border border-[#E2E7DF] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={
                    l.photos?.[0] ||
                    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={l.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E2E7DF]"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <Badge variant={l.status === 'ACTIVE' ? 'active' : 'neutral'} dot>
                      {l.status}
                    </Badge>
                    <span className="text-[#72857D] text-[11px] font-semibold">
                      {l.systemType.replace(/_/g, ' ')}
                    </span>
                    <Rating rating={l.rating} reviewCount={l.reviewCount} size="sm" />
                  </div>

                  <h3 className="text-sm font-bold text-[#0F1F1A] line-clamp-1">{l.title}</h3>
                  <p className="text-xs text-[#4A5D55] line-clamp-1 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#72857D] shrink-0" />
                    <span>
                      {l.address}, {l.area}
                    </span>
                  </p>

                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <PriceDisplay
                      pricePerKwh={l.pricePerKwh}
                      monthlyPrice={l.monthlyPrice}
                      size="sm"
                    />
                    <span className="text-[#CBD4C7]">•</span>
                    <span className="text-[#0F1F1A] font-mono font-semibold">{l.capacityKw} kW</span>
                    <span className="text-[#CBD4C7]">•</span>
                    <span className="text-[#4A5D55]">{l.photos?.length || 0} photos</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E2E7DF] shrink-0">
                <button
                  type="button"
                  onClick={() => openPhotoManager(l)}
                  className="btn btn-secondary btn-sm"
                  title="Attach or remove installation photos"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#134E3A]" />
                  <span>Photos</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(l)}
                  className={`btn btn-sm ${
                    l.status === 'ACTIVE' ? 'btn-secondary' : 'btn-forest'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{l.status === 'ACTIVE' ? 'Pause' : 'Activate'}</span>
                </button>

                <Link
                  to={`/solar/${l.listingId}`}
                  className="p-2 border border-[#CBD4C7] rounded-lg text-[#4A5D55] hover:bg-[#EFF2EC] transition"
                  title="View Public Listing"
                >
                  <Eye className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setDeleteId(l.listingId)}
                  className="p-2 text-[#72857D] hover:text-rose-700 hover:bg-rose-50 transition rounded-lg"
                  title="Delete Listing"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Manage Installation Photos Modal */}
      <Modal
        open={!!photoEditListing}
        onClose={() => !savingPhotos && setPhotoEditListing(null)}
        title="Installation Photos"
        subtitle={photoEditListing?.title}
        maxWidth="lg"
      >
        <div className="space-y-5">
          <PhotoManager photos={draftPhotos} onChange={setDraftPhotos} />
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E2E7DF]">
            <button
              type="button"
              disabled={savingPhotos}
              onClick={() => setPhotoEditListing(null)}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={savingPhotos}
              onClick={handleSavePhotos}
              className="btn btn-primary btn-sm"
            >
              {savingPhotos ? 'Saving...' : 'Save Photos'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Remove Solar Array"
        description="Are you sure you want to deactivate and remove this solar listing from the marketplace?"
        confirmLabel="Remove Array"
      />
    </DashboardLayout>
  );
};

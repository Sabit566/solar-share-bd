import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { solarApi } from '../../api/solar';
import { reviewsApi } from '../../api/reviews';
import { favoritesApi } from '../../api/favorites';
import { messagesApi } from '../../api/messages';
import { useAuth } from '../../context/AuthContext';
import { ErrorState } from '../../components/common/ErrorState';
import { Rating } from '../../components/common/Rating';
import { FeatureList } from '../../components/solar/FeatureList';
import { PhotoManager } from '../../components/solar/PhotoManager';
import { Modal } from '../../components/ui/Modal';
import { SolarListing } from '../../types/solar';
import { Review } from '../../types/review';
import {
  ChevronLeft,
  MapPin,
  Zap,
  CalendarClock,
  ShieldCheck,
  Heart,
  MessageCircle,
  Sun,
  Image as ImageIcon
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const SYSTEM_TYPE_LABELS: Record<string, string> = {
  ROOFTOP: 'Rooftop Solar',
  GROUND_MOUNT: 'Ground Mount',
  COMMUNITY: 'Community Solar'
};

const FEATURE_LABELS: Record<string, string> = {
  batteryStorage: 'Battery Storage',
  netMetering: 'Net Metering',
  evCharging: 'EV Charging',
  remoteMonitoring: 'Remote Monitoring',
  installation: 'Free Installation',
  maintenance: 'Maintenance Included',
  gridExport: 'Grid Export'
};

export const SolarDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [listing, setListing] = useState<SolarListing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [draftPhotos, setDraftPhotos] = useState<string[]>([]);
  const [savingPhotos, setSavingPhotos] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([solarApi.getById(id), reviewsApi.getByListing(id)])
      .then(([listingData, reviewList]: [SolarListing, Review[]]) => {
        setListing(listingData);
        setReviews(Array.isArray(reviewList) ? reviewList : (reviewList as any).items ?? []);
        favoritesApi.isFavorite(id).then(setIsFavorite).catch(() => {});
      })
      .catch((err) => setError(err.message || 'Failed to load listing'))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleFavorite = async () => {
    if (!listing) return;
    try {
      if (isFavorite) {
        await favoritesApi.remove(listing.listingId);
        setIsFavorite(false);
      } else {
        await favoritesApi.add(listing.listingId);
        setIsFavorite(true);
        showToast('Added to saved arrays', 'success');
      }
    } catch {
      showToast('Could not update saved arrays', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-[#E2E7DF] rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-white border border-[#E2E7DF] rounded-xl" />
          <div className="h-64 bg-white border border-[#E2E7DF] rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <ErrorState message={error || 'Listing not found'} />
        <div className="text-center mt-4">
          <Link to="/search" className="text-[#134E3A] font-semibold hover:underline">
            Back to search
          </Link>
        </div>
      </div>
    );
  }

  const handleMessageProvider = async () => {
    if (!listing) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.userId === listing.providerId) {
      showToast('This is your own solar listing', 'error');
      return;
    }
    setMessaging(true);
    try {
      const conv = await messagesApi.createConversation(listing.providerId, listing.listingId);
      navigate(`/messages/${conv.conversationId}`);
    } catch {
      showToast('Could not start conversation', 'error');
      setMessaging(false);
    }
  };

  const features = (Array.isArray(listing.features) ? listing.features : []) as string[];
  const isOwner = user?.userId === listing.providerId;

  const openPhotoModal = () => {
    setDraftPhotos(Array.isArray(listing.photos) ? [...listing.photos] : []);
    setPhotoModalOpen(true);
  };

  const handleSavePhotos = async () => {
    setSavingPhotos(true);
    try {
      const updated = await solarApi.update(listing.listingId, { photos: draftPhotos });
      setListing((prev) => (prev ? { ...prev, photos: updated.photos } : prev));
      showToast('Installation photos saved', 'success');
      setPhotoModalOpen(false);
    } catch {
      showToast('Failed to save photos', 'error');
    } finally {
      setSavingPhotos(false);
    }
  };

  return (
    <div className="bg-[#F7F8F5] min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A5D55] hover:text-[#0B2B22]"
          >
            <ChevronLeft className="w-4 h-4" /> Back to solar arrays
          </Link>
          <button
            type="button"
            onClick={toggleFavorite}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg border transition ${
              isFavorite
                ? 'border-rose-300 text-rose-700 bg-rose-50'
                : 'border-[#CBD4C7] bg-white text-[#4A5D55] hover:border-rose-300'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-600' : ''}`} />
            {isFavorite ? 'Saved' : 'Save Array'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E3A] bg-[#EFF2EC] px-2.5 py-1 rounded-md">
                  <Sun className="w-3.5 h-3.5 text-amber-600" />
                  {SYSTEM_TYPE_LABELS[listing.systemType] || listing.systemType}
                </span>
                <Rating rating={listing.rating} reviewCount={listing.reviewCount} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F1A] tracking-tight">
                {listing.title}
              </h1>
              <p className="text-sm text-[#4A5D55] mt-1.5 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#134E3A] shrink-0" />
                <span>
                  {listing.address}, {listing.area}, {listing.city}
                </span>
              </p>
              <p className="text-sm text-[#4A5D55] mt-4 leading-relaxed">{listing.description}</p>
            </div>

            {/* Technical Specs */}
            <div className="bg-white rounded-xl border border-[#E2E7DF] p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-[#F7F8F5] border border-[#E2E7DF]">
                <Zap className="w-4 h-4 text-amber-600 mb-1.5" />
                <div className="text-lg font-bold text-[#0F1F1A] font-mono">{listing.capacityKw} kW</div>
                <div className="text-[11px] text-[#4A5D55]">Installed capacity</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F8F5] border border-[#E2E7DF]">
                <span className="text-xs font-bold text-[#134E3A] block mb-1.5">BDT</span>
                <div className="text-lg font-bold text-[#0F1F1A] font-mono">৳{listing.pricePerKwh}</div>
                <div className="text-[11px] text-[#4A5D55]">Rate per kWh</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F8F5] border border-[#E2E7DF]">
                <CalendarClock className="w-4 h-4 text-[#134E3A] mb-1.5" />
                <div className="text-lg font-bold text-[#0F1F1A]">Monthly</div>
                <div className="text-[11px] text-[#4A5D55]">Billing cycle</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F8F5] border border-[#E2E7DF]">
                <ShieldCheck className="w-4 h-4 text-[#134E3A] mb-1.5" />
                <div className="text-lg font-bold text-[#0F1F1A] capitalize">
                  {listing.cancellationPolicy.toLowerCase()}
                </div>
                <div className="text-[11px] text-[#4A5D55]">Cancellation policy</div>
              </div>
            </div>

            {features.length > 0 && (
              <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F1F1A] mb-3">
                  System Features
                </h2>
                <FeatureList features={features.map((f) => FEATURE_LABELS[f] || f)} />
              </div>
            )}

            {(isOwner || (listing.photos && listing.photos.length > 0)) && (
              <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F1F1A]">
                    Installation Photos
                  </h2>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={openPhotoModal}
                      className="btn btn-secondary btn-sm"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#134E3A]" />
                      <span>Manage Photos</span>
                    </button>
                  )}
                </div>
                {listing.photos && listing.photos.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {listing.photos.map((photo, i) => (
                      <img
                        key={i}
                        src={photo}
                        alt={listing.title}
                        className="rounded-lg w-full h-44 object-cover border border-[#E2E7DF]"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#72857D]">
                    No installation photos attached yet. Click &ldquo;Manage Photos&rdquo; to upload.
                  </p>
                )}
              </div>
            )}

            {/* Reviews */}
            <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F1F1A] mb-4">
                Subscriber Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-[#72857D]">No subscriber reviews yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r.reviewId} className="border-b border-[#E2E7DF] pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <Rating rating={r.rating} />
                        <span className="text-xs text-[#72857D] tabular-nums">
                          {new Date(r.createdAt).toLocaleDateString('en-BD')}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A5D55] mt-1.5">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Subscription Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-[#E2E7DF] p-6 sticky top-24">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                Monthly Plan
              </span>
              <div className="text-3xl font-bold text-[#0F1F1A] font-mono mt-1 mb-1">
                ৳{listing.monthlyPrice ?? Math.round(listing.pricePerKwh * 100)}
                <span className="text-sm font-sans font-normal text-[#72857D]"> / month</span>
              </div>
              <p className="text-xs text-[#4A5D55] mb-5">
                or customize your kWh share at ৳{listing.pricePerKwh}/kWh
              </p>

              <button
                type="button"
                onClick={() => navigate(`/checkout/${listing.listingId}`)}
                className="btn btn-primary w-full"
              >
                Subscribe Now
              </button>
              <button
                type="button"
                onClick={handleMessageProvider}
                disabled={messaging || user?.userId === listing.providerId}
                className="btn btn-secondary w-full mt-2.5"
              >
                <MessageCircle className="w-4 h-4 text-[#134E3A]" />
                {messaging ? 'Opening chat...' : 'Message Provider'}
              </button>
              <p className="text-[11px] text-[#72857D] text-center mt-4">
                Cancel anytime · Instant digital pass · Transparent billing
              </p>
            </div>
          </div>
        </div>
      </div>
      <Modal
        open={photoModalOpen}
        onClose={() => !savingPhotos && setPhotoModalOpen(false)}
        title="Manage Installation Photos"
        subtitle={listing.title}
        maxWidth="lg"
      >
        <div className="space-y-5">
          <PhotoManager photos={draftPhotos} onChange={setDraftPhotos} />
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E2E7DF]">
            <button
              type="button"
              disabled={savingPhotos}
              onClick={() => setPhotoModalOpen(false)}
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
    </div>
  );
};

export default SolarDetailsPage;

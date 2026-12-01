import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Zap, ArrowUpRight } from 'lucide-react';
import { SolarListing } from '../../types/solar';
import { Rating } from '../common/Rating';
import { PriceDisplay } from '../common/PriceDisplay';
import { FavoriteButton } from '../common/FavoriteButton';
import { FeatureList } from './FeatureList';

interface SolarCardProps {
  listing: SolarListing;
  highlighted?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const SYSTEM_BADGE: Record<string, string> = {
  ROOFTOP: 'Rooftop Solar',
  GROUND_MOUNT: 'Ground Mount',
  COMMUNITY: 'Community Solar'
};

export const SolarCard: React.FC<SolarCardProps> = ({
  listing,
  highlighted = false,
  onMouseEnter,
  onMouseLeave
}) => {
  const hasEv = listing.features.some(
    (a) => a.toLowerCase() === 'evcharging' || a.toLowerCase() === 'ev'
  );

  const photo =
    listing.photos && listing.photos.length > 0
      ? listing.photos[0]
      : 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80';

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`group relative flex flex-col bg-white rounded-xl overflow-hidden border transition-all duration-150 ${
        highlighted
          ? 'border-[#0B2B22] ring-2 ring-[#134E3A]/15'
          : 'border-[#E2E7DF] hover:border-[#CBD4C7]'
      }`}
    >
      {/* Photo Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFF2EC]">
        <img
          src={photo}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          loading="lazy"
        />

        {/* Favorite Button */}
        <div className="absolute top-3 right-3 z-10">
          <FavoriteButton listingId={listing.listingId} size="md" />
        </div>

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#0B2B22]/90 text-white">
            {SYSTEM_BADGE[listing.systemType] || listing.systemType.replace(/_/g, ' ')}
          </span>
          {hasEv && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-400 text-[#0F1F1A]">
              <Zap className="w-3 h-3" />
              EV ready
            </span>
          )}
        </div>

        {/* Capacity & Distance */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
          <span className="bg-white/95 px-2 py-0.5 rounded-md text-[11px] font-bold text-[#0F1F1A] font-mono tabular-nums">
            {listing.capacityKw} kW
          </span>
          {listing.distance !== undefined && (
            <span className="bg-white/95 px-2 py-0.5 rounded-md text-[11px] font-medium text-[#4A5D55] flex items-center gap-1 tabular-nums">
              <MapPin className="w-3 h-3 text-[#134E3A]" />
              {listing.distance.toFixed(1)} km
            </span>
          )}
        </div>
      </div>

      {/* Content Container */}
      <Link
        to={`/solar/${listing.listingId}`}
        className="flex flex-col flex-grow p-4 focus:outline-none"
      >
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-[#0F1F1A] text-[15px] group-hover:text-[#134E3A] transition-colors line-clamp-1">
            {listing.title}
          </h3>
          <Rating rating={listing.rating} reviewCount={listing.reviewCount} size="sm" />
        </div>

        <p className="text-xs text-[#4A5D55] flex items-center gap-1 mb-3 line-clamp-1">
          <MapPin className="w-3.5 h-3.5 text-[#72857D] shrink-0" />
          <span>
            {listing.area}, {listing.city}
          </span>
        </p>

        {/* Features preview */}
        <div className="mb-4">
          <FeatureList features={listing.features} maxDisplay={3} size="sm" />
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-3 border-t border-[#E2E7DF] flex items-center justify-between">
          <PriceDisplay
            pricePerKwh={listing.pricePerKwh}
            monthlyPrice={listing.monthlyPrice}
            size="md"
          />
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#134E3A] group-hover:translate-x-0.5 transition-transform">
            View plan <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </div>
  );
};

import React from 'react';
import { SolarListing } from '../../types/solar';
import { SolarCard } from './SolarCard';
import { Search, RotateCcw } from 'lucide-react';

interface SolarGridProps {
  listings: SolarListing[];
  loading?: boolean;
  activeListingId?: string | null;
  onHoverListing?: (id: string | null) => void;
  onResetFilters?: () => void;
}

export const SolarGrid: React.FC<SolarGridProps> = ({
  listings,
  loading = false,
  activeListingId,
  onHoverListing,
  onResetFilters
}) => {
  if (loading) {
    return (
      <div className="ss-solar-grid">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl overflow-hidden border border-stone-200 animate-pulse flex flex-col"
          >
            <div className="aspect-[16/10] bg-stone-200" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-stone-200 rounded w-3/4" />
              <div className="h-3 bg-stone-100 rounded w-1/2" />
              <div className="flex gap-2 pt-2">
                <div className="h-5 bg-stone-100 rounded w-16" />
                <div className="h-5 bg-stone-100 rounded w-20" />
              </div>
              <div className="pt-3 border-t border-stone-100 flex justify-between">
                <div className="h-5 bg-stone-200 rounded w-16" />
                <div className="h-4 bg-stone-200 rounded w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-dashed border-stone-300">
        <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center mb-4">
          <Search className="w-5 h-5" />
        </div>
        <h3 className="text-base font-semibold text-stone-900 mb-1">No solar installations found</h3>
        <p className="text-sm text-stone-500 max-w-sm mb-6">
          Nothing matches your current filters. Try a wider area or fewer filters.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn btn-primary"
          >
            <RotateCcw className="w-4 h-4" />
            Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="ss-solar-grid">
      {listings.map((listing) => (
        <SolarCard
          key={listing.listingId}
          listing={listing}
          highlighted={activeListingId === listing.listingId}
          onMouseEnter={() => onHoverListing?.(listing.listingId)}
          onMouseLeave={() => onHoverListing?.(null)}
        />
      ))}
    </div>
  );
};

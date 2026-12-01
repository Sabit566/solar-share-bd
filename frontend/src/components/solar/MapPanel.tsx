import React, { useState } from 'react';
import { SolarListing } from '../../types/solar';
import { Layers, Navigation, ZoomIn, ZoomOut, X, Star, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MapPanelProps {
  listings: SolarListing[];
  activeListingId?: string | null;
  onSelectListing?: (id: string | null) => void;
  className?: string;
}

export const MapPanel: React.FC<MapPanelProps> = ({
  listings,
  activeListingId,
  onSelectListing,
  className = ''
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedListing, setSelectedListing] = useState<SolarListing | null>(null);
  const [mapTargetListing, setMapTargetListing] = useState<SolarListing | null>(null);
  const [openDistrictKey, setOpenDistrictKey] = useState<string | null>(null);

  // Compute bounding box around Bangladesh coordinates
  // Bangladesh center ~ 23.81° N, 90.41° E (Dhaka)
  // Lat range: 20.6 to 26.6
  // Lng range: 88.2 to 92.6
  const minLat = 20.6;
  const maxLat = 26.6;
  const minLng = 88.2;
  const maxLng = 92.6;

  const getCoordinatesPercent = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 80 + 10;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 80 + 10;
    return {
      x: Math.min(92, Math.max(8, x)),
      y: Math.min(92, Math.max(8, y))
    };
  };

  const handlePinClick = (listing: SolarListing) => {
    setSelectedListing(listing);
    setMapTargetListing(listing);
    onSelectListing?.(listing.listingId);
  };

  const handleDistrictClick = (key: string, groupListings: SolarListing[]) => {
    setOpenDistrictKey((prev) => (prev === key ? null : key));
    setSelectedListing(null);
    setMapTargetListing(groupListings[0] ?? null);
  };

  // Group listings by district so each district gets a single tag
  // positioned at the centroid of its listings' coordinates.
  const districtGroups = new Map<
    string,
    { name: string; listings: SolarListing[]; lat: number; lng: number }
  >();
  listings.forEach((listing) => {
    const key = listing.area.trim().toLowerCase();
    const group = districtGroups.get(key);
    if (group) {
      group.listings.push(listing);
      group.lat += listing.latitude;
      group.lng += listing.longitude;
    } else {
      districtGroups.set(key, {
        name: listing.area.trim(),
        listings: [listing],
        lat: listing.latitude,
        lng: listing.longitude
      });
    }
  });
  districtGroups.forEach((group) => {
    group.lat /= group.listings.length;
    group.lng /= group.listings.length;
  });

  // De-overlap district tags: tags in the same map cell are fanned out in a
  // small circle so they never sit on top of each other.
  const CELL_SIZE = 10;
  const buckets = new Map<string, { key: string; x: number; y: number }[]>();
  districtGroups.forEach((group, key) => {
    const c = getCoordinatesPercent(group.lat, group.lng);
    const cell = `${Math.floor(c.x / CELL_SIZE)},${Math.floor(c.y / CELL_SIZE)}`;
    const bucket = buckets.get(cell) ?? [];
    bucket.push({ key, x: c.x, y: c.y });
    buckets.set(cell, bucket);
  });

  const districtPositions = new Map<string, { x: number; y: number }>();
  buckets.forEach((bucket) => {
    if (bucket.length === 1) {
      districtPositions.set(bucket[0].key, { x: bucket[0].x, y: bucket[0].y });
      return;
    }
    const cx = bucket.reduce((sum, b) => sum + b.x, 0) / bucket.length;
    const cy = bucket.reduce((sum, b) => sum + b.y, 0) / bucket.length;
    const radius = Math.min(8, bucket.length * 2.5);
    bucket.forEach((b, i) => {
      const angle = (2 * Math.PI * i) / bucket.length - Math.PI / 2;
      districtPositions.set(b.key, {
        x: Math.min(92, Math.max(8, cx + radius * Math.cos(angle))),
        y: Math.min(92, Math.max(8, cy + radius * Math.sin(angle)))
      });
    });
  });

  return (
    <div
      className={`relative w-full h-full min-h-[420px] bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 select-none ${className}`}
    >
      {/* Stylized Vector Map Grid Background */}
      <div
        className="absolute inset-0 opacity-40 transition-transform duration-300"
        style={{
          transform: `scale(${zoomLevel})`,
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.08) 0%, transparent 70%),
            linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 40px 40px, 40px 40px'
        }}
      />

      {/* Stylized Bangladesh Road Network Arteries */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-30 stroke-stone-600"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ring Road Loop */}
        <path
          d="M 50 150 Q 200 40 380 180 T 320 380 Q 150 420 50 150"
          fill="none"
          strokeWidth="3"
          strokeDasharray="6 4"
        />
        {/* Dhaka–Chattogram Highway Axis */}
        <line x1="220" y1="180" x2="310" y2="440" strokeWidth="4" className="stroke-amber-500/40" />
        {/* Dhaka–Sylhet / Northeast Axis */}
        <line x1="220" y1="180" x2="450" y2="120" strokeWidth="4" className="stroke-amber-500/30" />
        {/* Highway Network */}
        <line x1="120" y1="190" x2="350" y2="180" strokeWidth="2" className="stroke-stone-500/50" />
      </svg>

      {/* Bangladesh District Labels */}
      <div className="absolute inset-0 pointer-events-none">
        <span className="absolute top-[14%] left-[42%] text-[11px] font-medium text-stone-500">
          Rangpur
        </span>
        <span className="absolute top-[26%] left-[52%] text-[11px] font-medium text-stone-500">
          Mymensingh
        </span>
        <span className="absolute top-[38%] left-[45%] text-[11px] font-medium text-stone-400">
          Dhaka
        </span>
        <span className="absolute top-[48%] left-[58%] text-[11px] font-medium text-stone-500">
          Sylhet
        </span>
        <span className="absolute top-[58%] left-[70%] text-[11px] font-medium text-stone-500">
          Chattogram
        </span>
        <span className="absolute top-[50%] left-[30%] text-[11px] font-medium text-stone-500">
          Rajshahi
        </span>
        <span className="absolute top-[66%] left-[42%] text-[11px] font-medium text-stone-500">
          Khulna
        </span>
        <span className="absolute top-[80%] left-[55%] text-[11px] font-medium text-stone-500">
          Barishal
        </span>
      </div>

      {/* District Tags */}
      {Array.from(districtGroups.entries()).map(([key, group]) => {
        const coords = districtPositions.get(key) ??
          getCoordinatesPercent(group.lat, group.lng);
        const isActive = group.listings.some(
          (l) => activeListingId === l.listingId || selectedListing?.listingId === l.listingId
        );

        return (
          <div
            key={key}
            onClick={() => handleDistrictClick(key, group.listings)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleDistrictClick(key, group.listings);
              }
            }}
            tabIndex={0}
            title={`${group.name} — ${group.listings.length} solar system${group.listings.length > 1 ? 's' : ''}`}
            aria-label={`${group.name} district, ${group.listings.length} solar listings`}
            style={{
              left: `${coords.x}%`,
              top: `${coords.y}%`,
              transform: `translate(-50%, -100%) scale(${isActive ? 1.15 : 1})`
            }}
            className={`absolute cursor-pointer transition-transform duration-150 z-20 group`}
          >
            {/* District Tag Pill */}
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-medium text-xs shadow-sm transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-amber-400 text-stone-950'
                  : 'bg-white text-stone-900 border border-stone-200 group-hover:bg-amber-400 group-hover:text-stone-950 group-hover:border-amber-400'
              }`}
            >
              <MapPin className="w-3 h-3" />
              <span className="font-semibold">{group.name}</span>
              {group.listings.length > 1 && (
                <span
                  className={`text-[10px] font-bold px-1 rounded ${
                    isActive ? 'bg-stone-950/20 text-stone-950' : 'bg-stone-900/10 text-stone-600'
                  }`}
                >
                  {group.listings.length}
                </span>
              )}
            </div>

            {/* Pin pointer triangle */}
            <div
              className={`w-2 h-2 mx-auto rotate-45 -mt-1 transition-colors ${
                isActive ? 'bg-amber-400' : 'bg-white border border-stone-200 group-hover:bg-amber-400 group-hover:border-amber-400'
              }`}
            />

            {/* Offers popup — shows on hover, stays open when the tag is clicked */}
            <div
              className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 z-30 ${
                openDistrictKey === key ? 'block' : 'hidden group-hover:block'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-lg shadow-xl border border-stone-200 p-2">
                <div className="flex items-center justify-between px-1 pb-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    {group.name} district
                  </p>
                  {openDistrictKey === key && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenDistrictKey(null);
                      }}
                      className="text-stone-400 hover:text-stone-700 p-0.5 rounded"
                      aria-label="Close offers"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <ul className="space-y-0.5 max-h-40 overflow-y-auto">
                  {group.listings.map((listing) => (
                    <li key={listing.listingId}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePinClick(listing);
                        }}
                        className="w-full text-left px-1.5 py-1 rounded-md hover:bg-stone-50 transition-colors"
                      >
                        <span className="block text-xs font-medium text-stone-900 truncate">
                          {listing.title}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-stone-500">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                          <span className="tabular-nums">{listing.rating.toFixed(1)}</span>
                          <span>· ৳{listing.pricePerKwh}/kWh · {listing.capacityKw} kW</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })}

      {/* Selected Listing Popup Card */}
      {selectedListing && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-white rounded-xl p-3 shadow-lg border border-stone-200 z-30">
          <div className="flex gap-3">
            <img
              src={selectedListing.photos[0]}
              alt={selectedListing.title}
              className="w-20 h-20 rounded-lg object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <span className="text-xs font-medium text-amber-800">
                  {selectedListing.area}
                </span>
                <button
                  onClick={() => setSelectedListing(null)}
                  className="text-stone-400 hover:text-stone-700 p-0.5 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h4 className="text-sm font-medium text-stone-900 truncate mt-0.5">
                {selectedListing.title}
              </h4>
              <div className="flex items-center gap-1.5 mt-1 text-xs text-stone-500">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="font-medium text-stone-700 tabular-nums">
                  {selectedListing.rating.toFixed(1)}
                </span>
                <span>· ৳{selectedListing.pricePerKwh}/kWh</span>
              </div>
              <Link
                to={`/solar/${selectedListing.listingId}`}
                className="mt-2 block w-full py-1.5 text-center bg-stone-900 hover:bg-stone-700 text-white rounded-lg text-xs font-medium transition-colors"
              >
                View listing
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Map Floating Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        <div className="flex flex-col bg-stone-900/90 border border-stone-700 rounded-lg overflow-hidden text-white">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.15))}
            className="p-2 hover:bg-stone-800 transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="h-px bg-stone-800" />
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(0.8, z - 0.15))}
            className="p-2 hover:bg-stone-800 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (mapTargetListing) {
              const queryText = [
                mapTargetListing.address,
                mapTargetListing.area,
                mapTargetListing.city !== mapTargetListing.area
                  ? mapTargetListing.city
                  : null,
                'Bangladesh'
              ]
                .filter((part) => typeof part === 'string' && part.trim())
                .join(', ');
              const query = encodeURIComponent(queryText || 'Bangladesh');
              window.open(
                `https://www.google.com/maps/search/?api=1&query=${query}`,
                '_blank',
                'noopener,noreferrer'
              );
              return;
            }
            setZoomLevel(1);
            setSelectedListing(null);
            setMapTargetListing(null);
          }}
          className="p-2 bg-stone-900/90 border border-stone-700 rounded-lg text-white hover:bg-stone-800 transition-colors"
          title={mapTargetListing ? 'Open location in Google Maps' : 'Center Bangladesh'}
        >
          <Navigation className="w-4 h-4 text-amber-400" />
        </button>
      </div>

      {/* Map Legend */}
      <div className="absolute top-4 left-4 z-20 bg-stone-900/85 border border-stone-700 px-3 py-1.5 rounded-lg text-white text-xs flex items-center gap-2">
        <Layers className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-medium">Bangladesh solar</span>
        <span className="text-stone-400 tabular-nums">{listings.length} systems</span>
      </div>
    </div>
  );
};

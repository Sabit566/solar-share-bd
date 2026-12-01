import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Sun, ChevronDown, Building2 } from 'lucide-react';
import { SystemType, SolarListing } from '../../types/solar';
import { solarApi } from '../../api/solar';
import { BD_DISTRICTS, POPULAR_DISTRICTS } from '../../constants/bangladesh';

interface SearchBarProps {
  initialArea?: string;
  initialSystemType?: SystemType | '';
  compact?: boolean;
  onSearch?: (filters: { area: string; systemType: string }) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialArea = '',
  initialSystemType = '',
  compact = false,
  onSearch
}) => {
  const navigate = useNavigate();
  const [area, setArea] = useState(initialArea);
  const [systemType, setSystemType] = useState<SystemType | ''>(initialSystemType);
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [listingMatches, setListingMatches] = useState<SolarListing[]>([]);

  const query = area.trim();
  const queryLower = query.toLowerCase();

  const districtMatches = useMemo(() => {
    if (!queryLower) return POPULAR_DISTRICTS;
    return BD_DISTRICTS.filter((d) => d.toLowerCase().includes(queryLower))
      .sort(
        (a, b) =>
          Number(!a.toLowerCase().startsWith(queryLower)) -
          Number(!b.toLowerCase().startsWith(queryLower))
      )
      .slice(0, 6);
  }, [queryLower]);

  const exactDistrict = BD_DISTRICTS.some((d) => d.toLowerCase() === queryLower);

  useEffect(() => {
    if (!showAreaDropdown || query.length < 1) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await solarApi.search({ area: query, limit: 4, sortBy: 'rating' });
        if (!cancelled) setListingMatches(res.items.slice(0, 4));
      } catch {
        if (!cancelled) setListingMatches([]);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, showAreaDropdown]);

  const closeDropdown = () => setShowAreaDropdown(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    closeDropdown();

    if (onSearch) {
      onSearch({ area, systemType });
    } else {
      const params = new URLSearchParams();
      if (area) params.append('area', area);
      if (systemType) params.append('systemType', systemType);
      navigate(`/search?${params.toString()}`);
    }
  };

  const pickDistrict = (district: string) => {
    setArea(district);
    closeDropdown();
  };

  const pickListing = (listing: SolarListing) => {
    closeDropdown();
    navigate(`/solar/${listing.listingId}`);
  };

  const suggestionDropdown = showAreaDropdown && (
    <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-[#E2E7DF] p-1.5 z-50 max-h-80 overflow-y-auto">
      {query.length === 0 && (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#72857D] px-2.5 py-1.5 block">
          Popular Districts in Bangladesh
        </span>
      )}

      {districtMatches.length > 0 && (
        <div className="grid grid-cols-1 gap-0.5">
          {districtMatches.map((loc) => (
            <button
              key={loc}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pickDistrict(loc)}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#0F1F1A] hover:bg-[#EFF2EC] transition-colors flex items-center justify-between"
            >
              <span className="font-medium">{loc}</span>
              <span className="text-xs text-[#72857D]">District</span>
            </button>
          ))}
        </div>
      )}

      {query.length > 0 && listingMatches.length > 0 && (
        <>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#72857D] px-2.5 py-1.5 mt-1 block border-t border-[#E2E7DF]">
            Matching Solar Arrays
          </span>
          <div className="grid grid-cols-1 gap-0.5">
            {listingMatches.map((listing) => (
              <button
                key={listing.listingId}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pickListing(listing)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#0F1F1A] hover:bg-[#EFF2EC] transition-colors flex items-center gap-2"
              >
                <Building2 className="w-4 h-4 text-[#134E3A] shrink-0" />
                <span className="truncate flex-1 font-medium">{listing.title}</span>
                <span className="text-xs text-[#4A5D55] shrink-0 tabular-nums font-mono">
                  {listing.area} · ৳{listing.pricePerKwh}/kWh
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {query.length > 0 && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            closeDropdown();
            if (onSearch) onSearch({ area, systemType });
            else {
              const params = new URLSearchParams();
              params.append('area', area);
              if (systemType) params.append('systemType', systemType);
              navigate(`/search?${params.toString()}`);
            }
          }}
          className="w-full text-left px-3 py-2 mt-1 rounded-lg text-sm font-semibold text-[#134E3A] hover:bg-[#EFF2EC] transition-colors flex items-center gap-2 border-t border-[#E2E7DF]"
        >
          <Search className="w-4 h-4" />
          <span>
            Search for &ldquo;{area}&rdquo;{exactDistrict ? '' : ' across all districts'}
          </span>
        </button>
      )}
    </div>
  );

  if (compact) {
    return (
      <form
        onSubmit={handleSearch}
        className="flex items-center gap-2 bg-white rounded-xl p-1.5 border border-[#CBD4C7] w-full max-w-2xl"
      >
        <div className="relative flex-1 flex items-center pl-2.5">
          <MapPin className="w-4 h-4 text-[#134E3A] shrink-0 mr-2" />
          <input
            type="text"
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setShowAreaDropdown(true);
            }}
            onFocus={() => setShowAreaDropdown(true)}
            onBlur={() => setTimeout(closeDropdown, 150)}
            placeholder="District or area in Bangladesh"
            className="w-full text-sm bg-transparent focus:outline-none text-[#0F1F1A] placeholder:text-[#72857D]"
            autoComplete="off"
          />
          {suggestionDropdown}
        </div>

        <div className="h-5 w-px bg-[#E2E7DF] hidden sm:block" />

        <div className="hidden sm:flex items-center px-2">
          <select
            value={systemType}
            onChange={(e) => setSystemType(e.target.value as SystemType | '')}
            className="text-xs font-semibold text-[#4A5D55] bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="">All array types</option>
            <option value="ROOFTOP">Rooftop</option>
            <option value="GROUND_MOUNT">Ground mount</option>
            <option value="COMMUNITY">Community</option>
          </select>
        </div>

        <button
          type="submit"
          aria-label="Search solar arrays"
          className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#0B2B22] text-white hover:bg-[#134E3A] transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>
    );
  }

  return (
    <div className="w-full max-w-4xl bg-white rounded-2xl p-2.5 border border-[#CBD4C7] shadow-sm">
      <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        {/* Location / Area */}
        <div className="relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F7F8F5] border border-[#E2E7DF] focus-within:border-[#134E3A] transition-colors sm:col-span-7">
          <MapPin className="w-4 h-4 text-[#134E3A] shrink-0" />
          <input
            type="text"
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setShowAreaDropdown(true);
            }}
            onFocus={() => setShowAreaDropdown(true)}
            onBlur={() => setTimeout(closeDropdown, 150)}
            placeholder="Enter district (e.g. Dhaka, Chattogram, Sylhet)"
            className="w-full text-sm text-[#0F1F1A] bg-transparent focus:outline-none placeholder:text-[#72857D]"
            autoComplete="off"
          />
          {suggestionDropdown}
        </div>

        {/* System Type & Submit */}
        <div className="flex items-stretch gap-2 sm:col-span-5">
          <div className="flex-1 flex items-center gap-2 px-3 rounded-xl bg-[#F7F8F5] border border-[#E2E7DF] min-w-0">
            <Sun className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="relative flex-1 min-w-0">
              <select
                value={systemType}
                onChange={(e) => setSystemType(e.target.value as SystemType | '')}
                className="w-full text-sm font-medium text-[#0F1F1A] bg-transparent focus:outline-none appearance-none cursor-pointer py-2.5 pr-5 truncate"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="">All arrays</option>
                <option value="ROOFTOP">Rooftop</option>
                <option value="GROUND_MOUNT">Ground mount</option>
                <option value="COMMUNITY">Community</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#72857D] absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 rounded-xl bg-[#0B2B22] hover:bg-[#134E3A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </form>

      {/* Quick district links */}
      <div className="mt-2 pt-2 border-t border-[#E2E7DF] flex items-center gap-1 overflow-x-auto pb-0.5 text-xs">
        <span className="text-[#72857D] font-semibold shrink-0 px-1.5">Popular:</span>
        {POPULAR_DISTRICTS.slice(0, 6).map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => {
              setArea(loc);
              if (onSearch) onSearch({ area: loc, systemType });
              else navigate(`/search?area=${encodeURIComponent(loc)}`);
            }}
            className="px-2.5 py-1 rounded-md text-[#4A5D55] font-medium hover:text-[#0F1F1A] hover:bg-[#EFF2EC] transition-colors shrink-0"
          >
            {loc}
          </button>
        ))}
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchBar } from '../../components/search/SearchBar';
import { FilterPanel, FilterState } from '../../components/search/FilterPanel';
import { SortDropdown } from '../../components/search/SortDropdown';
import { SolarGrid } from '../../components/solar/SolarGrid';
import { MapPanel } from '../../components/solar/MapPanel';
import { ErrorState } from '../../components/common/ErrorState';
import { solarApi } from '../../api/solar';
import { SolarListing, SystemType } from '../../types/solar';
import { SlidersHorizontal, Map, List, X } from 'lucide-react';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const areaParam = searchParams.get('area') || '';
  const systemTypeParam = (searchParams.get('systemType') as SystemType) || '';
  const sortByParam = (searchParams.get('sortBy') as 'price' | 'rating' | 'distance') || 'rating';

  const [listings, setListings] = useState<SolarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeListingId, setActiveListingId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    systemType: systemTypeParam,
    minPrice: undefined,
    maxPrice: undefined,
    rating: undefined,
    features: []
  });

  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'distance'>(sortByParam);
  const [error, setError] = useState<unknown | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await solarApi.search({
        area: areaParam || undefined,
        systemType: filters.systemType || undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        rating: filters.rating,
        features: filters.features.length > 0 ? filters.features.join(',') : undefined,
        sortBy
      });
      setListings(res.items);
    } catch (e) {
      console.error('Failed to load listings', e);
      setError(e);
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [areaParam, filters, sortBy]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleResetFilters = () => {
    setFilters({
      systemType: '',
      minPrice: undefined,
      maxPrice: undefined,
      rating: undefined,
      features: []
    });
    setSortBy('rating');
  };

  return (
    <div className="ss-search-results-page flex flex-col min-h-screen">
      {/* Sticky Filter Header */}
      <div className="sticky top-16 z-30 bg-[#F7F8F5]/95 backdrop-blur-md border-b border-[#E2E7DF] py-3 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-[1920px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="w-full md:max-w-2xl">
            <SearchBar
              initialArea={areaParam}
              initialSystemType={filters.systemType}
              compact
              onSearch={(params) => {
                const next = new URLSearchParams(searchParams);
                if (params.area) next.set('area', params.area);
                else next.delete('area');
                if (params.systemType) next.set('systemType', params.systemType);
                else next.delete('systemType');
                setSearchParams(next);
              }}
            />
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#CBD4C7] rounded-lg text-xs font-semibold text-[#0F1F1A] hover:bg-[#EFF2EC]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#134E3A]" />
              <span>Filters</span>
              {filters.features.length > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              )}
            </button>

            <SortDropdown value={sortBy} onChange={setSortBy} />

            <div className="lg:hidden flex bg-[#EFF2EC] p-0.5 rounded-lg border border-[#E2E7DF] text-xs font-medium">
              <button
                type="button"
                onClick={() => setMobileView('list')}
                className={`p-1.5 rounded-md transition-colors ${
                  mobileView === 'list' ? 'bg-white text-[#0F1F1A] shadow-xs' : 'text-[#72857D]'
                }`}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileView('map')}
                className={`p-1.5 rounded-md transition-colors ${
                  mobileView === 'map' ? 'bg-white text-[#0F1F1A] shadow-xs' : 'text-[#72857D]'
                }`}
                title="Map view"
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Results Container */}
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-6 flex-grow">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {areaParam ? `Solar Arrays in ${areaParam}` : 'Verified Solar Arrays in Bangladesh'}
            </h1>
            <p className="text-xs text-[#4A5D55] mt-0.5 tabular-nums">
              {listings.length} {listings.length === 1 ? 'array available' : 'arrays available'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar Filters */}
          <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-36">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
            />
          </div>

          {/* Results Grid / Map */}
          <div className="lg:col-span-9 grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className={`xl:col-span-7 ${mobileView === 'map' ? 'hidden xl:block' : 'block'}`}>
              {error ? (
                <ErrorState
                  error={error}
                  onRetry={loadListings}
                  title="Unable to load solar listings"
                />
              ) : (
                <SolarGrid
                  listings={listings}
                  loading={loading}
                  activeListingId={activeListingId}
                  onHoverListing={setActiveListingId}
                  onResetFilters={handleResetFilters}
                />
              )}
            </div>

            <div
              className={`xl:col-span-5 lg:sticky lg:top-36 h-[calc(100vh-170px)] min-h-[460px] ${
                mobileView === 'list' ? 'hidden xl:block' : 'block'
              }`}
            >
              <MapPanel
                listings={listings}
                activeListingId={activeListingId}
                onSelectListing={setActiveListingId}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B2B22]/60 flex justify-end lg:hidden">
          <div className="w-full max-w-sm bg-[#F7F8F5] h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E7DF] mb-4">
              <h3 className="font-bold text-[#0F1F1A] text-base">Filters</h3>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[#72857D] hover:text-[#0F1F1A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              className="border-0 p-0 shadow-none"
            />

            <div className="pt-6 border-t border-[#E2E7DF] mt-6">
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="btn btn-primary w-full"
              >
                Show {listings.length} {listings.length === 1 ? 'result' : 'results'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

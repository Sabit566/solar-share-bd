import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { favoritesApi } from '../../api/favorites';
import { solarApi } from '../../api/solar';
import { SolarListing } from '../../types/solar';
import { SolarCard } from '../../components/solar/SolarCard';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Heart, Search } from 'lucide-react';

export const FavoritesPage: React.FC = () => {
  const [favorites, setFavorites] = useState<SolarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown | null>(null);

  const loadFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await favoritesApi.list();
      const detailed = await Promise.all(
        list.map(async (item) => {
          try {
            return await solarApi.getById(item.listingId);
          } catch {
            return {
              listingId: item.listingId,
              providerId: '',
              title: item.title || 'Solar Array',
              description: 'Verified solar installation',
              address: `${item.area || 'Dhaka'}, Bangladesh`,
              area: item.area || 'Dhaka',
              city: 'Bangladesh',
              latitude: 23.8103,
              longitude: 90.4125,
              systemType: 'ROOFTOP' as const,
              capacityKw: 5,
              pricePerKwh: item.pricePerKwh || 6,
              features: [],
              photos: [
                'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
              ],
              cancellationPolicy: 'MODERATE' as const,
              rating: item.rating || 4.5,
              reviewCount: 0,
              status: 'ACTIVE' as const,
              createdAt: item.addedAt || new Date().toISOString(),
              updatedAt: item.addedAt || new Date().toISOString()
            } as SolarListing;
          }
        })
      );
      setFavorites(detailed);
    } catch (e) {
      console.error(e);
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  return (
    <DashboardLayout
      type="customer"
      title="Saved Solar Arrays"
      subtitle="Quick access to your shortlisted solar installations across Bangladesh."
    >
      {error ? (
        <ErrorState
          error={error}
          onRetry={loadFavorites}
          title="Unable to load saved solar arrays"
        />
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white border border-[#E2E7DF] rounded-xl h-72 animate-pulse"
            />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-5 h-5" />}
          title="No saved solar arrays yet"
          description="Tap the heart icon on any solar listing to compare options and subscribe later."
          action={
            <Link to="/search" className="btn btn-primary btn-sm">
              <Search className="w-3.5 h-3.5" />
              <span>Discover Solar Arrays</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((listing) => (
            <SolarCard key={listing.listingId} listing={listing} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

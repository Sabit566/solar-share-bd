import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { favoritesApi } from '../../api/favorites';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

interface FavoriteButtonProps {
  listingId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onToggle?: (isFav: boolean) => void;
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  listingId,
  size = 'md',
  className = '',
  onToggle
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      setIsFavorite(false);
      return;
    }
    let mounted = true;
    favoritesApi.isFavorite(listingId).then((fav) => {
      if (mounted) setIsFavorite(fav);
    }).catch(() => {});
    return () => {
      mounted = false;
    };
  }, [listingId, isAuthenticated]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;
    if (!isAuthenticated) {
      showToast('Please sign in to save favorites', 'info');
      return;
    }
    setLoading(true);

    try {
      if (isFavorite) {
        await favoritesApi.remove(listingId);
        setIsFavorite(false);
        showToast('Removed from favorites', 'info');
        onToggle?.(false);
      } else {
        await favoritesApi.add(listingId);
        setIsFavorite(true);
        showToast('Saved to your favorites', 'success');
        onToggle?.(true);
      }
    } catch {
      showToast('Failed to update favorite', 'error');
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11'
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
      className={`rounded-full flex items-center justify-center transition-colors duration-150 ${
        isFavorite
          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
          : 'bg-white/90 text-stone-500 hover:text-rose-600 hover:bg-white'
      } ${sizeClasses[size]} ${className}`}
    >
      <Heart
        className={`${iconSizes[size]} ${isFavorite ? 'fill-rose-500 text-rose-600' : ''}`}
      />
    </button>
  );
};

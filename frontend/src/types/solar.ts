export type SystemType = 'ROOFTOP' | 'GROUND_MOUNT' | 'COMMUNITY';
export type SolarFeature =
  | 'batteryStorage'
  | 'netMetering'
  | 'evCharging'
  | 'remoteMonitoring'
  | 'installation'
  | 'maintenance'
  | 'gridExport';
export type CancellationPolicy = 'FLEXIBLE' | 'MODERATE' | 'STRICT';
export type ListingStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED' | 'AVAILABLE';

export interface SolarListing {
  listingId: string;
  providerId: string;
  title: string;
  description: string;
  address: string;
  area: string;
  city: string;
  latitude: number;
  longitude: number;
  systemType: SystemType;
  capacityKw: number;
  pricePerKwh: number;
  monthlyPrice?: number;
  features: SolarFeature[] | string[];
  photos: string[];
  cancellationPolicy: CancellationPolicy;
  rating: number;
  reviewCount: number;
  distance?: number;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateListingInput {
  title: string;
  description: string;
  address: string;
  area: string;
  city: string;
  latitude: number;
  longitude: number;
  systemType: SystemType;
  capacityKw: number;
  pricePerKwh: number;
  monthlyPrice?: number;
  features?: SolarFeature[];
  photos?: string[];
  cancellationPolicy?: CancellationPolicy;
}

export interface UpdateListingInput extends Partial<CreateListingInput> {}

export interface SolarSearchParams {
  area?: string;
  city?: string;
  lat?: number;
  lng?: number;
  radius?: number;
  minPrice?: number;
  maxPrice?: number;
  systemType?: SystemType;
  minCapacityKw?: number;
  maxCapacityKw?: number;
  features?: string;
  rating?: number;
  sortBy?: 'price' | 'rating' | 'distance';
  limit?: number;
  providerId?: string;
}

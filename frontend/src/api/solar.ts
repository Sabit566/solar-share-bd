import { apiClient } from './client';
import { SolarListing, SolarSearchParams } from '../types/solar';
import { PaginatedData } from '../types/api';

export const solarApi = {
  /**
   * Search solar listings with optional filters (area, city, radius, dates, systemType, price, etc.)
   * GET /solar
   */
  async search(filters: SolarSearchParams = {}): Promise<PaginatedData<SolarListing>> {
    const res = await apiClient.get<PaginatedData<SolarListing>>('/solar', {
      area: filters.area,
      city: filters.city,
      lat: filters.lat,
      lng: filters.lng,
      radius: filters.radius,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      systemType: filters.systemType,
      features: filters.features,
      rating: filters.rating,
      sortBy: filters.sortBy,
      limit: filters.limit || 20
    });

    if (res && res.data) {
      // If backend returns array directly or items property
      if (Array.isArray(res.data)) {
        return {
          items: res.data,
          pagination: { count: res.data.length, total: res.data.length, nextToken: null, limit: filters.limit || 20 }
        };
      }
      return res.data;
    }

    return {
      items: [],
      pagination: { count: 0, total: 0, nextToken: null, limit: filters.limit || 20 }
    };
  },

  /**
   * Retrieve a single solar listing by ID
   * GET /solar/{id}
   */
  async getById(id: string): Promise<SolarListing> {
    const res = await apiClient.get<SolarListing>(`/solar/${id}`);
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Solar listing '${id}' not found`);
  },


  /**
   * Create a new solar listing (PROVIDER / ADMIN)
   * POST /solar
   */
  async create(data: Partial<SolarListing>): Promise<SolarListing> {
    const res = await apiClient.post<SolarListing>('/solar', data);
    if (res && res.data) {
      return res.data;
    }
    throw new Error('Failed to create solar listing');
  },

  /**
   * Update an existing solar listing (PROVIDER / ADMIN)
   * PUT /solar/{id}
   */
  async update(id: string, data: Partial<SolarListing>): Promise<SolarListing> {
    const res = await apiClient.put<SolarListing>(`/solar/${id}`, data);
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Failed to update listing '${id}'`);
  },

  /**
   * Soft-delete a solar listing (PROVIDER / ADMIN)
   * DELETE /solar/{id}
   */
  async delete(id: string): Promise<boolean> {
    const res = await apiClient.delete<{ message: string }>(`/solar/${id}`);
    return !!res?.success;
  },

  /**
   * Update listing status (ACTIVE / INACTIVE / SUSPENDED)
   * PATCH /solar/{id}/status
   */
  async updateStatus(id: string, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Promise<SolarListing> {
    const res = await apiClient.patch<SolarListing>(`/solar/${id}/status`, { status });
    if (res && res.data) {
      return res.data;
    }
    throw new Error(`Failed to update status for listing '${id}'`);
  },

  /**
   * Get reviews for a solar listing
   * GET /solar/{id}/reviews
   */
  async getReviews(id: string): Promise<any[]> {
    const res = await apiClient.get<any>(`/reviews/listing/${id}`);
    if (res && res.data) {
      if (Array.isArray(res.data)) return res.data;
      if (Array.isArray(res.data.items)) return res.data.items;
    }
    return [];
  }
};

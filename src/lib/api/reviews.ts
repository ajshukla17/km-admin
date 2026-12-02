import { apiClient } from './client';
import { AdminReview, ReviewsQueryParams } from '@/types/review';

export const reviewsApi = {
  getReviews: async (params: ReviewsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.search) query.append('search', params.search);
    if (params.minRating) query.append('minRating', String(params.minRating));
    if (params.maxRating) query.append('maxRating', String(params.maxRating));
    if (params.targetType && params.targetType !== 'all') query.append('targetType', params.targetType);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);

    const res = await apiClient.get<{
      reviews: AdminReview[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/reviews?${query.toString()}`);

    return res.data;
  },

  approveReview: async (id: string) => {
    const res = await apiClient.patch<{ message: string }>(`/admin/reviews/${id}/approve`);
    return res.data;
  },

  deleteReview: async (id: string) => {
    const res = await apiClient.delete<{
      message: string;
      data?: {
        newAverageRating: number;
        newTotalReviews: number;
      };
    }>(`/admin/reviews/${id}`);
    return res.data;
  },
};

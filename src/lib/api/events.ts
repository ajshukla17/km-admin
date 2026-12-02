import { apiClient } from './client';
import { CashfreeSyncResult, EventPaymentsResponse } from '@/types/events';

export interface FetchEventPaymentsParams {
  page?: number;
  limit?: number;
  status?: string;
  purpose?: string;
  search?: string;
}

export const eventsApi = {
  getPayments: async (
    params: FetchEventPaymentsParams = {}
  ): Promise<EventPaymentsResponse> => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.purpose && params.purpose !== 'all') query.set('purpose', params.purpose);
    if (params.search && params.search.trim()) query.set('search', params.search.trim());

    const qs = query.toString();
    const res = await apiClient.get<EventPaymentsResponse>(
      `/admin/events/payments${qs ? `?${qs}` : ''}`
    );
    return res.data;
  },

  syncPayments: async (orderId?: string): Promise<CashfreeSyncResult> => {
    const res = await apiClient.post<CashfreeSyncResult>(
      '/admin/events/payments/sync',
      orderId ? { orderId } : {}
    );
    return res.data;
  },
};

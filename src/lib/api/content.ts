import { apiClient } from './client';
import { AdminNotificationLog, AdminBanner, NotificationSendResult } from '@/types/content';

export const contentApi = {
  sendNotification: async (title: string, body: string, target = 'all') => {
    const res = await apiClient.post<{
      log: AdminNotificationLog;
      metrics: {
        totalTargeted: number;
        successCount: number;
        failedCount: number;
        invalidTokensRemoved: number;
      };
    }>('/admin/notifications/send', { title, body, target });

    return {
      message: res.message,
      log: res.data.log,
      metrics: res.data.metrics,
    };
  },

  getNotificationHistory: async (page = 1, limit = 10) => {
    const res = await apiClient.get<{
      logs: AdminNotificationLog[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/notifications/history?page=${page}&limit=${limit}`);
    return res.data;
  },

  getBanners: async () => {
    const res = await apiClient.get<{ banners: AdminBanner[] }>('/admin/banners');
    return res.data.banners;
  },

  createBanner: async (payload: {
    title: string;
    imageUrl: string;
    targetUrl?: string;
    order?: number;
    isActive?: boolean;
  }) => {
    const res = await apiClient.post<{ banner: AdminBanner }>('/admin/banners', payload);
    return res.data.banner;
  },

  updateBanner: async (
    id: string,
    payload: {
      title?: string;
      imageUrl?: string;
      targetUrl?: string;
      order?: number;
      isActive?: boolean;
    }
  ) => {
    const res = await apiClient.patch<{ banner: AdminBanner }>(`/admin/banners/${id}`, payload);
    return res.data.banner;
  },

  deleteBanner: async (id: string) => {
    const res = await apiClient.delete(`/admin/banners/${id}`);
    return res.data;
  },
};

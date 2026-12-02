import { apiClient, getStoredToken } from './client';
import { env } from '@/lib/config/env';
import {
  UserGrowthItem,
  AppointmentFunnelItem,
  RevenueItem,
  AnalyticsRange,
  ExportType,
} from '@/types/analytics';

export const analyticsApi = {
  getUserGrowth: async (range: AnalyticsRange = '30d') => {
    const res = await apiClient.get<{ range: string; growth: UserGrowthItem[] }>(
      `/admin/analytics/user-growth?range=${range}`
    );
    return res.data.growth;
  },

  getAppointmentFunnel: async (range: AnalyticsRange = '30d') => {
    const res = await apiClient.get<{ range: string; funnel: AppointmentFunnelItem[] }>(
      `/admin/analytics/appointment-funnel?range=${range}`
    );
    return res.data.funnel;
  },

  getRevenueAnalytics: async (range: AnalyticsRange = '30d') => {
    const res = await apiClient.get<{ range: string; revenue: RevenueItem[] }>(
      `/admin/analytics/revenue?range=${range}`
    );
    return res.data.revenue;
  },

  exportCSV: async (type: ExportType, range: AnalyticsRange = '30d') => {
    const token = getStoredToken();
    const url = `${env.NEXT_PUBLIC_API_URL}/admin/analytics/export?type=${type}&range=${range}`;

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(url, { method: 'GET', headers });
    if (!res.ok) {
      throw new Error(`CSV Export failed (${res.status})`);
    }

    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', `knockmedic-${type}-${range}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  },
};

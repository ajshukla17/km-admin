import { apiClient } from './client';
import { DashboardStatsData, SystemHealthStatus } from '@/types/admin';

export interface AdminAlertItem {
  id: string;
  title: string;
  count: number;
  subtitle: string;
  href: string;
  category: string;
}

export interface AdminAlertsSummaryData {
  totalPendingAlerts: number;
  items: AdminAlertItem[];
}

export const adminApi = {
  getHealth: async () => {
    const res = await apiClient.get<SystemHealthStatus>('/admin/health');
    return res.data;
  },

  getStats: async () => {
    const res = await apiClient.get<DashboardStatsData>('/admin/stats');
    return res.data;
  },

  getAlertsSummary: async () => {
    const res = await apiClient.get<AdminAlertsSummaryData>('/admin/alerts-summary');
    return res.data;
  },
};

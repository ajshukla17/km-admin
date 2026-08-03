import { apiClient } from './client';
import { DashboardStatsData, SystemHealthStatus } from '@/types/admin';

export const adminApi = {
  getHealth: async () => {
    const res = await apiClient.get<SystemHealthStatus>('/admin/health');
    return res.data;
  },

  getStats: async () => {
    const res = await apiClient.get<DashboardStatsData>('/admin/stats');
    return res.data;
  },
};

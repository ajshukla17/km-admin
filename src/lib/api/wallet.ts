import { apiClient } from './client';
import {
  AdminWallet,
  AdminTransaction,
  AdminPayout,
  AdminPayoutDetail,
  WalletsQueryParams,
  TransactionsQueryParams,
  PayoutsQueryParams,
} from '@/types/wallet';

export const walletApi = {
  getWallets: async (params: WalletsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.search) query.append('search', params.search);
    if (params.role) query.append('role', params.role);

    const res = await apiClient.get<{
      wallets: AdminWallet[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/wallets?${query.toString()}`);

    return res.data;
  },

  getTransactions: async (params: TransactionsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.type && params.type !== 'all') query.append('type', params.type);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);

    const ownerIdParam = params.ownerId || 'all';
    const res = await apiClient.get<{
      transactions: AdminTransaction[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/wallets/${ownerIdParam}/transactions?${query.toString()}`);

    return res.data;
  },

  getPayouts: async (params: PayoutsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.ownerType) query.append('ownerType', params.ownerType);

    const res = await apiClient.get<{
      payouts: AdminPayout[];
      pendingCount: number;
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/payouts?${query.toString()}`);

    return res.data;
  },

  getPayoutDetail: async (id: string) => {
    const res = await apiClient.get<{ payout: AdminPayoutDetail }>(`/admin/payouts/${id}`);
    return res.data.payout;
  },

  approvePayout: async (id: string) => {
    const res = await apiClient.patch<{
      withdrawal: AdminPayout;
      paymentNotice?: string;
    }>(`/admin/payouts/${id}/approve`);
    return res.data;
  },

  rejectPayout: async (id: string, reason: string) => {
    const res = await apiClient.patch<{
      withdrawal: AdminPayout;
    }>(`/admin/payouts/${id}/reject`, { reason });
    return res.data;
  },
};

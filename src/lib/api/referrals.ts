import { apiClient } from './client';
import { AdminReferral, ReferralsQueryParams, WalletLedgerEntry } from '@/types/referral';

export const referralsApi = {
  getReferrals: async (params: ReferralsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.fromDoctorId) query.append('fromDoctorId', params.fromDoctorId);
    if (params.search) query.append('search', params.search);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);

    const res = await apiClient.get<{
      referrals: AdminReferral[];
      pendingCount: number;
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/referrals?${query.toString()}`);

    return res.data;
  },

  approveCredit: async (id: string) => {
    const res = await apiClient.patch<{
      referral: AdminReferral;
      ledger: WalletLedgerEntry;
    }>(`/admin/referrals/${id}/credit`);
    return res.data;
  },

  disputeReferral: async (id: string, reason: string) => {
    const res = await apiClient.patch<{
      referral: AdminReferral;
      ledger?: WalletLedgerEntry;
    }>(`/admin/referrals/${id}/dispute`, { reason });
    return res.data;
  },
};

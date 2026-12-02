import { apiClient } from './client';

export interface SalesDashboardStats {
  role?: string;
  totalLeads: number;
  totalPartners: number;
  completedLeads: number;
  totalPaid: number;
}

export interface PartnerStatsItem {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  role: string;
  employeeCode?: string;
  territory?: string;
  googleEmail?: string;
  isGoogleLinked?: boolean;
  status: 'pending_activation' | 'active' | 'inactive' | 'suspended';
  joinedAt?: string;
  createdAt?: string;
  bankDetails?: {
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    upiId?: string;
    verified?: boolean;
  };
  totalLeads: number;
  activeLeads: number;
  completedLeads: number;
  totalEarned: number;
  pendingEarnings: number;
  lastLeadAt?: string | null;
  conversionRate: number;
  user?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
  };
}

export interface PartnerStatsResponse {
  partners: PartnerStatsItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface RecentLeadItem {
  _id: string;
  leadId: string;
  patientName: string;
  patientCity?: string;
  serviceCategory: string;
  urgency: string;
  status: string;
  createdAt: string;
  commissionStatus?: string;
}

export interface CommissionItem {
  _id: string;
  leadId?: {
    _id: string;
    leadId: string;
    patientName: string;
    serviceCategory: string;
    status?: string;
  };
  serviceCategory?: string;
  calculatedAmount: number;
  finalAmount: number;
  status: 'pending' | 'under_review' | 'approved' | 'paid' | 'cancelled';
  createdAt: string;
  note?: string;
}

export interface PartnerDetailResponse {
  profile: PartnerStatsItem;
  stats: {
    totalLeads: number;
    activeLeads: number;
    completedLeads: number;
    totalEarned: number;
    pendingEarnings: number;
    lastLeadAt: string | null;
    conversionRate: number;
  };
  recentLeads: RecentLeadItem[];
  commissions: CommissionItem[];
}

export const salesApi = {
  getDashboard: async () => {
    const res = await apiClient.get<SalesDashboardStats>('/sales/dashboard');
    return res.data;
  },

  getPartnerStats: async (params?: {
    role?: string;
    territory?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.role && params.role !== 'all') query.append('role', params.role);
    if (params?.territory && params.territory !== 'all') query.append('territory', params.territory);
    if (params?.status && params.status !== 'all') query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', String(params.page));
    if (params?.limit) query.append('limit', String(params.limit));

    const qs = query.toString();
    const endpoint = `/sales/team/stats${qs ? `?${qs}` : ''}`;
    const res = await apiClient.get<PartnerStatsResponse>(endpoint);
    return res.data;
  },

  getPartnerDetail: async (profileId: string) => {
    const res = await apiClient.get<PartnerDetailResponse>(`/sales/team/${profileId}/detail`);
    return res.data;
  },

  inviteSalesMember: async (data: {
    fullName: string;
    googleEmail: string;
    role: string;
    territory?: string;
    managerId?: string;
  }) => {
    const res = await apiClient.post<PartnerStatsItem>('/sales/team/invite', data);
    return res.data;
  },
};

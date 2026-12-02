import { apiClient } from './client';
import { PatientEnquiry, EnquiryListResponse, EnquiryStatus } from '@/types/enquiry';

export interface EnquiriesQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  search?: string;
}

export const enquiriesApi = {
  getEnquiries: async (params: EnquiriesQueryParams = {}): Promise<EnquiryListResponse> => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.search) query.append('search', params.search);

    const res = await apiClient.get<EnquiryListResponse>(`/enquiries?${query.toString()}`);
    return res.data;
  },

  getEnquiryById: async (id: string): Promise<PatientEnquiry> => {
    const res = await apiClient.get<{ success: boolean; data: PatientEnquiry }>(`/enquiries/${id}`);
    return res.data.data;
  },

  updateStatus: async (
    id: string,
    data: { status?: EnquiryStatus; notes?: string; assignedTo?: string }
  ): Promise<PatientEnquiry> => {
    const res = await apiClient.patch<{ success: boolean; data: PatientEnquiry }>(
      `/enquiries/${id}`,
      data
    );
    return res.data.data;
  },

  deleteEnquiry: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/enquiries/${id}`);
    return res.data;
  },
};

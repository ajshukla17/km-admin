import { apiClient } from './client';
import {
  AdminLabTest,
  AdminLab,
  LabPricingMapping,
  LabTestsQueryParams,
} from '@/types/labCatalog';

export const labCatalogApi = {
  getLabTests: async (params: LabTestsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.search) query.append('search', params.search);
    if (params.category && params.category !== 'all') query.append('category', params.category);

    const res = await apiClient.get<{
      tests: AdminLabTest[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/admin/lab-tests?${query.toString()}`);

    return res.data;
  },

  createLabTest: async (payload: {
    name: string;
    category?: string;
    description?: string;
    price: number;
    sampleType?: string;
    fastingRequired?: boolean;
    reportTimeHours?: number;
    labIds?: string[];
  }) => {
    const res = await apiClient.post<{ test: AdminLabTest }>(`/admin/lab-tests`, payload);
    return res.data;
  },

  updateLabTest: async (
    testName: string,
    payload: {
      name?: string;
      category?: string;
      description?: string;
      sampleType?: string;
      fastingRequired?: boolean;
      reportTimeHours?: number;
      price?: number;
    }
  ) => {
    const encodedName = encodeURIComponent(testName);
    const res = await apiClient.patch<{ updatedLabsCount: number }>(`/admin/lab-tests/${encodedName}`, payload);
    return res.data;
  },

  deleteLabTest: async (testName: string) => {
    const encodedName = encodeURIComponent(testName);
    const res = await apiClient.delete<{ removedFromLabsCount: number }>(`/admin/lab-tests/${encodedName}`);
    return res.data;
  },

  getLabs: async () => {
    const res = await apiClient.get<{ labs: AdminLab[] }>(`/admin/labs`);
    return res.data.labs;
  },

  getTestPricing: async (testName: string) => {
    const encodedName = encodeURIComponent(testName);
    const res = await apiClient.get<{ testName: string; mappings: LabPricingMapping[] }>(
      `/admin/lab-tests/${encodedName}/pricing`
    );
    return res.data.mappings;
  },

  updateTestPricing: async (
    testName: string,
    payload: {
      labId: string;
      price?: number;
      discountedPrice?: number | null;
      action?: 'update' | 'unlink';
    }
  ) => {
    const encodedName = encodeURIComponent(testName);
    const res = await apiClient.patch<{ message: string }>(
      `/admin/lab-tests/${encodedName}/pricing`,
      payload
    );
    return res.data;
  },
};

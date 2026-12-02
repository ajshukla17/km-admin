export interface AdminLabTest extends Record<string, unknown> {
  _id?: string;
  sampleId?: string;
  name: string;
  code?: string;
  category: string;
  description?: string;
  sampleType: string;
  fastingRequired: boolean;
  reportTimeHours: number;
  offeringLabsCount: number;
  minPrice: number;
  maxPrice: number;
  samplePrice?: number;
}

export interface AdminLab extends Record<string, unknown> {
  _id: string;
  name: string;
  type: string;
  email?: string;
  phone?: string;
  city?: string;
  isVerified?: boolean;
  testsCount?: number;
}

export interface LabPricingMapping extends Record<string, unknown> {
  labId: string;
  labName: string;
  labType?: string;
  city?: string;
  testId?: string;
  price: number;
  discountedPrice?: number | null;
  isActive?: boolean;
}

export interface LabTestsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}

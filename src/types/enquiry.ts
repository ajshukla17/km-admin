export type EnquiryCategory = 'doctor' | 'lab' | 'emergency' | 'general';
export type EnquiryStatus = 'pending' | 'in_progress' | 'contacted' | 'resolved' | 'cancelled';

export interface PatientEnquiry {
  _id: string;
  referenceId: string;
  category: EnquiryCategory;
  enquiry: string;
  phone: string;
  status: EnquiryStatus;
  notes: string;
  assignedTo?: string | null;
  contactedAt?: string | null;
  resolvedAt?: string | null;
  metadata?: {
    ip?: string;
    userAgent?: string;
    source?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryCounts {
  total: number;
  pending: number;
  in_progress: number;
  contacted: number;
  resolved: number;
  emergencyActive: number;
}

export interface EnquiryListResponse {
  success: boolean;
  data: PatientEnquiry[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  counts: EnquiryCounts;
}

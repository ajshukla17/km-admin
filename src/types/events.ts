export type EventPaymentStatus = 'created' | 'paid' | 'failed' | 'refunded';

export type EventPaymentPurpose =
  | 'camp'
  | 'appointment'
  | 'video'
  | 'lab'
  | 'consultation';

export interface EventPaymentItem {
  _id: string;
  cashfreeOrderId: string;
  cashfreePaymentId: string | null;
  cfOrderStatus: string | null;
  purpose: EventPaymentPurpose;
  eventName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  amount: number;
  currency: string;
  couponCode: string | null;
  discountAmount: number;
  paymentMethod: string | null;
  status: EventPaymentStatus;
  paidAt: string | null;
  createdAt: string;
}

export interface EventPaymentsSummary {
  totalOrders: number;
  totalCollectedAmount: number;
  paidCount: number;
  pendingCount: number;
  failedCount: number;
  campPaidAmount: number;
  campPaidCount: number;
  campTotalOrders: number;
  totalDiscountAmount: number;
  gatewayConfigured: boolean;
}

export interface EventPaymentsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface EventPaymentsResponse {
  payments: EventPaymentItem[];
  summary: EventPaymentsSummary;
  pagination: EventPaymentsPagination;
}

export interface CashfreeSyncResult {
  checked: number;
  updatedCount: number;
  paidCount: number;
}

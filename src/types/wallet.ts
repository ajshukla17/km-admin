export type PayoutStatus = 'requested' | 'processing' | 'credited' | 'failed' | 'rejected';
export type LedgerStatus = 'pending' | 'settled' | 'reversed';

export interface BankDetailsSnapshot {
  accountNumberMasked?: string;
  accountNumber?: string;
  ifsc?: string;
  ifscCode?: string;
  accountHolderName?: string;
  bankName?: string;
  upiId?: string | null;
}

export interface AdminWallet extends Record<string, unknown> {
  ownerId: string;
  ownerType: 'doctor' | 'lab';
  name: string;
  email?: string;
  phone?: string;
  subTitle?: string;
  bankDetails?: BankDetailsSnapshot | null;
  availableBalance: number;
  pendingBalance: number;
  currency: string;
  createdAt: string | Date;
}

export interface AdminTransaction extends Record<string, unknown> {
  _id: string;
  doctorId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    specialization?: string;
  } | string;
  amount: number;
  type: 'referral_credit' | 'withdrawal' | 'other' | string;
  referenceId?: string;
  referenceModel?: string;
  status: LedgerStatus;
  note?: string;
  settledAt?: string | Date;
  reversedAt?: string | Date;
  reversedReason?: string;
  createdAt: string | Date;
}

export interface AdminPayout extends Record<string, unknown> {
  _id: string;
  ownerType: 'doctor' | 'lab';
  ownerId: string;
  ownerName?: string;
  userId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
  };
  amount: number;
  currency: string;
  status: PayoutStatus;
  bank?: BankDetailsSnapshot;
  totalLifetimeRevenue?: number;
  failureReason?: string;
  processedAt?: string | Date;
  creditedAt?: string | Date;
  invoiceUrl?: string;
  createdAt: string | Date;
}

export interface AdminPayoutDetail extends AdminPayout {
  totalPaidOut: number;
  availableBalance: number;
  pendingBalance: number;
  fullBankDetails: {
    accountNumber: string;
    accountHolderName: string;
    ifscCode: string;
    bankName: string;
    upiId?: string | null;
  };
}

export interface WalletsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

export interface TransactionsQueryParams {
  ownerId?: string;
  page?: number;
  limit?: number;
  type?: string;
  startDate?: string;
  endDate?: string;
}

export interface PayoutsQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  ownerType?: string;
}

export type ReferralStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'visit_completed'
  | 'expired';

export type ReferralTargetType = 'doctor' | 'hospital';

export interface WalletLedgerEntry {
  _id: string;
  doctorId: string;
  amount: number;
  type: string;
  status: 'pending' | 'settled' | 'reversed';
  reversedReason?: string;
  createdAt: string | Date;
}

export interface AdminReferral extends Record<string, unknown> {
  _id: string;
  userId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
  };
  appointmentId?: string;
  fromDoctorId?: {
    _id: string;
    name: string;
    specialization?: string;
    phone?: string;
    clinicName?: string;
  } | string;
  fromDoctorName: string;
  patient?: {
    name?: string;
    age?: number;
    gender?: string;
  };
  targetType: ReferralTargetType;
  targetId: string;
  targetName: string;
  note?: string;
  attachments?: { url: string; name?: string }[];
  status: ReferralStatus;
  respondedAt?: string | Date;
  visitCompletedAt?: string | Date;
  expiresAt: string | Date;
  walletCreditId?: WalletLedgerEntry | string;
  flagged?: boolean;
  flagReason?: string;
  recent7DayCount?: number;
  isHighVolume?: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ReferralsQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  fromDoctorId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export type AppointmentStatus =
  | 'pending_payment'
  | 'booked'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no-show'
  | 'expired';

export type ConsultationMode = 'clinic' | 'video' | 'emergency';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export interface PatientSummary {
  name: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  phone?: string;
}

export interface TriageSummary {
  sessionId?: string;
  severity?: string;
  recommendedSpecialist?: string;
  summary?: string;
}

export interface CancellationInfo {
  reason?: string;
  by?: 'user' | 'doctor' | 'system';
  at?: string | Date;
}

export interface RescheduledInfo {
  dateKey?: string;
  startTime?: string;
  at?: string | Date;
}

export interface AdminAppointment extends Record<string, unknown> {
  _id: string;
  userId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
  doctorId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    specialization: string;
    clinicName?: string;
    fees?: Record<string, number>;
  };
  doctorName: string;
  specialization: string;
  doctorPhoto?: string;
  clinicName?: string;
  date: string | Date;
  dateKey: string;
  startTime: string;
  endTime: string;
  scheduledAt: string | Date;
  consultationMode: ConsultationMode;
  reason?: string;
  patient?: PatientSummary;
  fee: number;
  paymentStatus: PaymentStatus;
  status: AppointmentStatus;
  holdsSlot?: boolean;
  triage?: TriageSummary;
  cancellation?: CancellationInfo;
  rescheduledFrom?: RescheduledInfo;
  referredByDoctorName?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface AppointmentsQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  doctorId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface UserGrowthItem {
  date: string;
  signups: number;
}

export interface AppointmentFunnelItem {
  stage: string;
  count: number;
}

export interface RevenueItem {
  date: string;
  consultations: number;
  labs: number;
  referrals: number;
  total: number;
}

export type AnalyticsRange = '7d' | '30d' | '90d';
export type ExportType = 'users' | 'appointments' | 'revenue' | 'referrals';

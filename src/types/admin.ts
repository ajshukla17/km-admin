export interface DashboardMetrics {
  sosCount: number;
  todayAppointments: number;
  pendingVerifications: number;
  pendingDoctors: number;
  pendingLabs: number;
  pendingHospitals: number;
  newSignups: number;
  totalPatients?: number;
  totalDoctors?: number;
  totalLabs?: number;
}

export interface UserGrowthDataPoint {
  date: string;
  signups: number;
}

export interface ActivityLogItem {
  id: string;
  title: string;
  type: 'appointment' | 'user' | 'sos' | 'doctor' | 'lab' | 'system';
  status: string;
  timestamp: string | Date;
  badge: string;
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'warning' | 'outline';
}

export interface DashboardStatsData {
  metrics: DashboardMetrics;
  charts: {
    userGrowth: UserGrowthDataPoint[];
  };
  activityLog?: ActivityLogItem[];
}

export interface SystemHealthStatus {
  status: string;
  service: string;
  timestamp: string;
}

export interface DashboardMetrics {
  sosCount: number;
  todayAppointments: number;
  pendingVerifications: number;
  pendingDoctors: number;
  pendingLabs: number;
  pendingHospitals: number;
  newSignups: number;
}

export interface UserGrowthDataPoint {
  date: string;
  signups: number;
}

export interface DashboardStatsData {
  metrics: DashboardMetrics;
  charts: {
    userGrowth: UserGrowthDataPoint[];
  };
}

export interface SystemHealthStatus {
  status: string;
  service: string;
  timestamp: string;
}

import { apiClient } from './client';
import { AdminAppointment, AppointmentsQueryParams } from '@/types/appointment';

export const appointmentsApi = {
  getAppointments: async (params: AppointmentsQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.doctorId) query.append('doctorId', params.doctorId);
    if (params.search) query.append('search', params.search);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);

    const endpoint = `/admin/appointments?${query.toString()}`;
    const res = await apiClient.get<{
      appointments: AdminAppointment[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(endpoint);

    return res.data;
  },

  getAppointmentById: async (id: string) => {
    const res = await apiClient.get<{ appointment: AdminAppointment }>(`/admin/appointments/${id}`);
    return res.data.appointment;
  },

  cancelAppointment: async (id: string, reason: string) => {
    const res = await apiClient.patch<{
      appointment: AdminAppointment;
      refundNotice?: string | null;
    }>(`/admin/appointments/${id}/cancel`, { reason });
    return res.data;
  },

  rescheduleAppointment: async (id: string, date: string, startTime: string) => {
    const res = await apiClient.patch<{ appointment: AdminAppointment }>(
      `/admin/appointments/${id}/reschedule`,
      { date, startTime }
    );
    return res.data.appointment;
  },
};

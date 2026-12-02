'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  CalendarCheck,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Calendar,
  Clock,
  XCircle,
  AlertTriangle,
  FileText,
  User,
  Stethoscope,
  Building2,
  CheckCircle2,
  DollarSign,
  Info,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { appointmentsApi } from '@/lib/api/appointments';
import { AdminAppointment, AppointmentStatus } from '@/types/appointment';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDateFilter, setStartDateFilter] = useState<string>('');
  const [endDateFilter, setEndDateFilter] = useState<string>('');

  // Modals state
  const [selectedAppointment, setSelectedAppointment] = useState<AdminAppointment | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  // Modal form states
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await appointmentsApi.getAppointments({
        page: currentPage,
        limit: 10,
        status: statusFilter,
        search: searchQuery,
        startDate: startDateFilter,
        endDate: endDateFilter,
      });

      setAppointments(data.appointments);
      setTotalRecords(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, statusFilter, searchQuery, startDateFilter, endDateFilter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleOpenDetail = (apt: AdminAppointment) => {
    setSelectedAppointment(apt);
    setIsDetailOpen(true);
  };

  const handleOpenReschedule = (apt: AdminAppointment) => {
    setSelectedAppointment(apt);
    setRescheduleDate(apt.dateKey || '');
    setRescheduleTime(apt.startTime || '');
    setActionError(null);
    setIsRescheduleOpen(true);
  };

  const handleOpenCancel = (apt: AdminAppointment) => {
    setSelectedAppointment(apt);
    setCancelReason('');
    setActionNotice(null);
    setActionError(null);
    setIsCancelOpen(true);
  };

  const handleExecuteReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointment || !rescheduleDate || !rescheduleTime) return;

    setActionLoading(true);
    setActionError(null);

    try {
      await appointmentsApi.rescheduleAppointment(
        selectedAppointment._id,
        rescheduleDate,
        rescheduleTime
      );
      setIsRescheduleOpen(false);
      fetchAppointments();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Reschedule failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleExecuteCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const res = await appointmentsApi.cancelAppointment(
        selectedAppointment._id,
        cancelReason || 'Cancelled by administrator'
      );

      if (res.refundNotice) {
        setActionNotice(res.refundNotice);
      } else {
        setIsCancelOpen(false);
      }
      fetchAppointments();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cancellation failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadgeVariant = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed':
      case 'booked':
      case 'completed':
        return 'default';
      case 'cancelled':
      case 'expired':
        return 'destructive';
      case 'pending_payment':
      case 'no-show':
        return 'warning';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <PageHeader
        title="Appointments Management"
        subtitle="Monitor, filter, reschedule, and manage patient consultation bookings across all providers."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAppointments}
            disabled={refreshing}
            className="text-xs h-9"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {/* Filter Toolbar Card */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search Box */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search patient or doctor..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-800 bg-transparent px-3 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-900"
              >
                <option value="all">All Statuses</option>
                <option value="booked">Booked</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="no-show">No Show</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            {/* Date Range Start */}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
              <Input
                type="date"
                value={startDateFilter}
                onChange={(e) => {
                  setStartDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 text-xs"
              />
            </div>

            {/* Date Range End */}
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={endDateFilter}
                onChange={(e) => {
                  setEndDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 text-xs"
              />
              {(startDateFilter || endDateFilter || statusFilter !== 'all' || searchQuery) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStatusFilter('all');
                    setSearchQuery('');
                    setStartDateFilter('');
                    setEndDateFilter('');
                    setCurrentPage(1);
                  }}
                  className="h-9 text-xs text-rose-500 hover:text-rose-600 shrink-0 px-2"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Appointments Data Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-emerald-500" />
              Appointments List
            </CardTitle>
            <CardDescription className="text-xs">
              Total {totalRecords} appointments matching criteria
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3 py-4">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : appointments.length === 0 ? (
            <EmptyState
              title="No appointments found"
              description="No booking records match the selected status or date filters."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider text-xs font-semibold">
                  <tr>
                    <th className="px-6 py-3.5">Patient Info</th>
                    <th className="px-6 py-3.5">Doctor & Specialty</th>
                    <th className="px-6 py-3.5">Date & Time</th>
                    <th className="px-6 py-3.5">Mode</th>
                    <th className="px-6 py-3.5">Fee & Payment</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                  {appointments.map((apt) => (
                    <tr
                      key={apt._id}
                      className="bg-transparent hover:bg-slate-100/80 dark:bg-white/[0.04] transition-colors"
                    >
                      {/* Patient Info */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {apt.patient?.name || apt.userId?.name || 'KnockMedic Patient'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {apt.patient?.phone || apt.userId?.phone || 'No phone'}
                        </div>
                      </td>

                      {/* Doctor & Specialty */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {apt.doctorName || apt.doctorId?.name || 'Doctor'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {apt.specialization}
                          {apt.clinicName ? ` • ${apt.clinicName}` : ''}
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatDate(apt.dateKey || apt.date)}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Clock className="h-3 w-3 text-slate-400" />
                          {apt.startTime} - {apt.endTime}
                        </div>
                      </td>

                      {/* Mode */}
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {apt.consultationMode}
                        </Badge>
                      </td>

                      {/* Fee & Payment Status */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatCurrency(apt.fee)}
                        </div>
                        <div className="mt-0.5">
                          <Badge
                            variant={
                              apt.paymentStatus === 'paid'
                                ? 'default'
                                : apt.paymentStatus === 'refunded'
                                  ? 'destructive'
                                  : 'warning'
                            }
                            className="text-[9px] uppercase px-1.5 py-0"
                          >
                            {apt.paymentStatus}
                          </Badge>
                        </div>
                      </td>

                      {/* Booking Status */}
                      <td className="px-6 py-4">
                        <Badge
                          variant={getStatusBadgeVariant(apt.status)}
                          className="capitalize text-[10px]"
                        >
                          {apt.status.replace('_', ' ')}
                        </Badge>
                        {apt.referredByDoctorName && (
                          <div className="text-[9px] text-emerald-600 dark:text-emerald-400 mt-1">
                            Ref by Dr. {apt.referredByDoctorName}
                          </div>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDetail(apt)}
                            title="View Full Details"
                            className="h-8 px-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" /> View
                          </Button>

                          {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenReschedule(apt)}
                                title="Reschedule Appointment"
                                className="h-8 px-2 text-xs"
                              >
                                <Calendar className="h-3.5 w-3.5" />
                              </Button>

                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleOpenCancel(apt)}
                                title="Cancel Appointment"
                                className="h-8 px-2 text-xs"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 text-xs mt-4">
              <span className="text-slate-500">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 px-3"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-8 px-3"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Appointment Details Modal Dialog */}
      {isDetailOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-6 text-xs animate-in zoom-in-95 duration-150 my-8 text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarCheck className="h-4 w-4 text-[#10B981]" />
                  Appointment Details
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-white/40 font-mono mt-0.5">ID: {selectedAppointment._id}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsDetailOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {/* Patient & Doctor Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-2">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 border-b pb-1 border-slate-200/85 dark:border-white/[0.08]">
                  <User className="h-3.5 w-3.5 text-[#10B981]" /> Patient Info
                </div>
                <p className="font-semibold text-slate-900 dark:text-white">{selectedAppointment.patient?.name || selectedAppointment.userId?.name}</p>
                <p className="text-slate-500 dark:text-white/50">Phone: {selectedAppointment.patient?.phone || selectedAppointment.userId?.phone || 'N/A'}</p>
                <p className="text-slate-500 dark:text-white/50">Age / Gender: {selectedAppointment.patient?.age || 'N/A'} yrs • {selectedAppointment.patient?.gender || 'N/A'}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-2">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 border-b pb-1 border-slate-200/85 dark:border-white/[0.08]">
                  <Stethoscope className="h-3.5 w-3.5 text-[#10B981]" /> Doctor Info
                </div>
                <p className="font-semibold text-slate-900 dark:text-white">{selectedAppointment.doctorName}</p>
                <p className="text-slate-500 dark:text-white/50">Specialization: {selectedAppointment.specialization}</p>
                <p className="text-slate-500 dark:text-white/50">Clinic: {selectedAppointment.clinicName || 'Private Practice'}</p>
              </div>
            </div>

            {/* Timing & Payment Summary */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Date & Time Slot:
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatDate(selectedAppointment.dateKey)} ({selectedAppointment.startTime} - {selectedAppointment.endTime})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" /> Consultation Fee:
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(selectedAppointment.fee)} ({selectedAppointment.paymentStatus})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Booking Status:</span>
                <Badge variant={getStatusBadgeVariant(selectedAppointment.status)}>
                  {selectedAppointment.status}
                </Badge>
              </div>
            </div>

            {/* Triage Summary if available */}
            {selectedAppointment.triage && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-amber-500" /> AI Triage Summary
                </div>
                <p className="text-[11px] mt-1">{selectedAppointment.triage.summary}</p>
              </div>
            )}

            {/* Cancellation Reason if cancelled */}
            {selectedAppointment.cancellation && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 space-y-1">
                <div className="font-semibold">Cancellation Record</div>
                <p>Reason: {selectedAppointment.cancellation.reason || 'No reason specified'}</p>
                <p className="text-[10px] opacity-80">By: {selectedAppointment.cancellation.by}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button size="sm" onClick={() => setIsDetailOpen(false)}>
                Close Details
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal Dialog */}
      {isRescheduleOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#1A7A6F]" />
                Reschedule Appointment
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsRescheduleOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-[rgba(255,90,54,0.3)] text-[#FF5A36] text-xs">
                {actionError}
              </div>
            )}

            <form onSubmit={handleExecuteReschedule} className="space-y-4">
              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">New Date (YYYY-MM-DD)</label>
                <Input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">New Start Time (HH:MM e.g. 10:30)</label>
                <Input
                  type="text"
                  placeholder="10:30"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsRescheduleOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={actionLoading} className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                  {actionLoading ? 'Saving...' : 'Confirm Reschedule'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Modal Dialog */}
      {isCancelOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-[#FF5A36] flex items-center gap-2">
                <XCircle className="h-4 w-4" />
                Cancel Appointment
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsCancelOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {selectedAppointment.paymentStatus === 'paid' && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-[rgba(245,158,11,0.3)] text-[#F59E0B] flex items-start gap-2 text-xs">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#F59E0B]" />
                <span>
                  <strong>Refund Automation Notice:</strong> Payment gateway automated refund is not wired up yet.
                  Cancelling will update booking status to cancelled and mark payment as refunded in records, but manual refund processing may be required.
                </span>
              </div>
            )}

            {actionNotice && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
                {actionNotice}
              </div>
            )}

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {actionError}
              </div>
            )}

            {!actionNotice && (
              <form onSubmit={handleExecuteCancel} className="space-y-4">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Reason for Cancellation</label>
                  <Input
                    type="text"
                    placeholder="Doctor unavailable / Admin cancellation..."
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsCancelOpen(false)}>
                    Close
                  </Button>
                  <Button type="submit" variant="destructive" size="sm" disabled={actionLoading}>
                    {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

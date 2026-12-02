'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  GitPullRequest,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Stethoscope,
  Building2,
  DollarSign,
  AlertCircle,
  Clock,
  ShieldAlert,
  Paperclip,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { referralsApi } from '@/lib/api/referrals';
import { AdminReferral, ReferralStatus } from '@/types/referral';
import { formatDate, formatCurrency } from '@/lib/utils';
import { SUSPICIOUS_REFERRAL_COUNT_THRESHOLD } from '@/config/constants';

export default function ReferralsPage() {
  const [referrals, setReferrals] = useState<AdminReferral[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filter States
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDateFilter, setStartDateFilter] = useState<string>('');
  const [endDateFilter, setEndDateFilter] = useState<string>('');

  // Modal States
  const [selectedReferral, setSelectedReferral] = useState<AdminReferral | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);

  // Form & Action states
  const [disputeReason, setDisputeReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchReferrals = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await referralsApi.getReferrals({
        page: currentPage,
        limit: 10,
        status: statusFilter,
        search: searchQuery,
        startDate: startDateFilter,
        endDate: endDateFilter,
      });

      setReferrals(data.referrals);
      setPendingCount(data.pendingCount);
      setTotalRecords(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch referrals:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, statusFilter, searchQuery, startDateFilter, endDateFilter]);

  useEffect(() => {
    fetchReferrals();
  }, [fetchReferrals]);

  const handleOpenDetail = (refItem: AdminReferral) => {
    setSelectedReferral(refItem);
    setIsDetailOpen(true);
  };

  const handleOpenApprove = (refItem: AdminReferral) => {
    setSelectedReferral(refItem);
    setActionError(null);
    setActionSuccess(null);
    setIsApproveOpen(true);
  };

  const handleOpenDispute = (refItem: AdminReferral) => {
    setSelectedReferral(refItem);
    setDisputeReason('');
    setActionError(null);
    setActionSuccess(null);
    setIsDisputeOpen(true);
  };

  const handleExecuteApprove = async () => {
    if (!selectedReferral) return;
    setActionLoading(true);
    setActionError(null);

    try {
      await referralsApi.approveCredit(selectedReferral._id);
      setActionSuccess('Credit approved successfully');
      setTimeout(() => {
        setIsApproveOpen(false);
        fetchReferrals();
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to approve credit';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleExecuteDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReferral) return;
    setActionLoading(true);
    setActionError(null);

    try {
      const res = await referralsApi.disputeReferral(
        selectedReferral._id,
        disputeReason || 'Disputed by administrator'
      );
      setActionSuccess('Referral disputed and credit reversed.');
      setTimeout(() => {
        setIsDisputeOpen(false);
        fetchReferrals();
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Dispute action failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadgeVariant = (status: ReferralStatus) => {
    switch (status) {
      case 'visit_completed':
        return 'default';
      case 'accepted':
        return 'secondary';
      case 'pending':
        return 'warning';
      case 'declined':
      case 'expired':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <PageHeader
        title="Referral Tracking & Audit"
        subtitle="Monitor doctor-to-doctor & doctor-to-hospital referrals, wallet credits, and high volume patterns."
        action={
          <div className="flex items-center gap-3">
            <Badge variant="warning" className="text-xs px-3 py-1">
              {pendingCount} Pending Action
            </Badge>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchReferrals}
              disabled={refreshing}
              className="text-xs h-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Filter Toolbar Card */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search referring or referred doctor..."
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
              <Filter className="h-4 w-4 text-slate-500 dark:text-white/40 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
              >
                <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">All Statuses</option>
                <option value="pending" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Pending Response</option>
                <option value="accepted" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Accepted</option>
                <option value="visit_completed" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Visit Completed</option>
                <option value="declined" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Declined</option>
                <option value="expired" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Expired</option>
                <option value="disputed" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Disputed / Flagged</option>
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

      {/* Referrals Data Table Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <GitPullRequest className="h-4 w-4 text-emerald-500" />
              Referrals Log
            </CardTitle>
            <CardDescription className="text-xs">
              Showing {referrals.length} of {totalRecords} total referral records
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
          ) : referrals.length === 0 ? (
            <EmptyState
              title="No referrals found"
              description="No referral records match the selected status or date filters."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-3.5">Referring Doctor</th>
                    <th className="px-6 py-3.5">Referred Target</th>
                    <th className="px-6 py-3.5">Patient Name</th>
                    <th className="px-6 py-3.5">Visit Status</th>
                    <th className="px-6 py-3.5">Wallet Credit</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                  {referrals.map((ref) => {
                    const isSuspicious = (ref.recent7DayCount || 0) >= SUSPICIOUS_REFERRAL_COUNT_THRESHOLD || ref.isHighVolume;
                    const hasCreditLedger = typeof ref.walletCreditId === 'object' && ref.walletCreditId !== null;

                    return (
                      <tr
                        key={ref._id}
                        className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors"
                      >
                        {/* Referring Doctor */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                            <span>Dr. {ref.fromDoctorName}</span>
                            {isSuspicious && (
                              <Badge variant="warning" className="text-[9px] px-1.5 py-0 flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3 text-amber-500" /> High Volume ({ref.recent7DayCount}/wk)
                              </Badge>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-white/50">
                            {typeof ref.fromDoctorId === 'object' ? ref.fromDoctorId?.specialization : ''}
                          </div>
                        </td>

                        {/* Referred Target */}
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {ref.targetType === 'doctor' ? (
                              <Stethoscope className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Building2 className="h-3.5 w-3.5 text-[#0F77FF]" />
                            )}
                            {ref.targetName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-white/50 capitalize">
                            Target: {ref.targetType}
                          </div>
                        </td>

                        {/* Patient */}
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {ref.patient?.name || 'Patient'}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-white/50">
                            {ref.patient?.age ? `${ref.patient.age} yrs` : ''} {ref.patient?.gender || ''}
                          </div>
                        </td>

                        {/* Visit Status */}
                        <td className="px-6 py-4">
                          <Badge variant={getStatusBadgeVariant(ref.status)} className="capitalize text-[10px]">
                            {ref.status.replace('_', ' ')}
                          </Badge>
                        </td>

                        {/* Wallet Credit Status */}
                        <td className="px-6 py-4">
                          {ref.flagged && ref.flagReason?.includes('reversed') ? (
                            <Badge variant="destructive" className="text-[9px] uppercase">
                              Disputed / Reversed
                            </Badge>
                          ) : ref.status === 'visit_completed' || hasCreditLedger ? (
                            <Badge variant="default" className="text-[9px] uppercase">
                              ₹100 Credited
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[9px] text-slate-500 dark:text-white/40 uppercase">
                              Pending Visit
                            </Badge>
                          )}
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4 text-slate-500 dark:text-white/50">
                          {formatDate(ref.createdAt)}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDetail(ref)}
                              title="View Details"
                              className="h-8 px-2 text-xs text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white"
                            >
                              <Eye className="h-3.5 w-3.5 mr-1" /> View
                            </Button>

                            {ref.status === 'visit_completed' && (!hasCreditLedger || (hasCreditLedger && (ref.walletCreditId as unknown as { status: string }).status !== 'settled')) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenApprove(ref)}
                                title="Approve Credit"
                                className="h-8 px-2 text-xs text-emerald-400"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Credit ₹100
                              </Button>
                            )}

                            {!ref.flagged && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleOpenDispute(ref)}
                                title="Dispute / Reverse Credit"
                                className="h-8 px-2 text-xs"
                              >
                                <ShieldAlert className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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

      {/* Referral Details Modal Dialog */}
      {isDetailOpen && selectedReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6 text-xs text-slate-900 dark:text-white animate-in zoom-in-95 duration-150 my-8">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <GitPullRequest className="h-4 w-4 text-emerald-400" />
                  Referral Record Details
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-white/50 font-mono mt-0.5">ID: {selectedReferral._id}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsDetailOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {/* Referring & Target Doctor Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-1.5">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 border-b pb-1 border-slate-200/70 dark:border-white/[0.06]">
                  <Stethoscope className="h-3.5 w-3.5 text-emerald-400" /> Referring Doctor
                </div>
                <p className="font-semibold text-sm">Dr. {selectedReferral.fromDoctorName}</p>
                {selectedReferral.isHighVolume && (
                  <p className="text-amber-400 font-semibold flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> High Volume: {selectedReferral.recent7DayCount} referrals this week
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-1.5">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 border-b pb-1 border-slate-200/70 dark:border-white/[0.06]">
                  <Building2 className="h-3.5 w-3.5 text-[#0F77FF]" /> Referred Target
                </div>
                <p className="font-semibold text-sm">{selectedReferral.targetName}</p>
                <p className="text-slate-500 dark:text-white/50 capitalize">Type: {selectedReferral.targetType}</p>
              </div>
            </div>

            {/* Patient & Notes */}
            <div className="p-4 rounded-xl border border-slate-200/85 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.02] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-white/50">Patient:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedReferral.patient?.name || 'Patient'} ({selectedReferral.patient?.age || 'N/A'} yrs, {selectedReferral.patient?.gender || 'N/A'})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-white/50">Visit Status:</span>
                <Badge variant={getStatusBadgeVariant(selectedReferral.status)}>
                  {selectedReferral.status}
                </Badge>
              </div>
              {selectedReferral.note && (
                <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
                  <span className="text-slate-500 dark:text-white/50 block mb-1">Clinical Note:</span>
                  <p className="text-slate-700 dark:text-white/80 bg-slate-50/75 dark:bg-white/[0.03] p-2.5 rounded-lg border border-slate-200/70 dark:border-white/[0.06]">
                    "{selectedReferral.note}"
                  </p>
                </div>
              )}
            </div>

            {/* Attachments if present */}
            {selectedReferral.attachments && selectedReferral.attachments.length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-2">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5 text-slate-500 dark:text-white/50" /> Medical Attachments ({selectedReferral.attachments.length})
                </div>
                <div className="space-y-1">
                  {selectedReferral.attachments.map((att, idx) => (
                    <a
                      key={idx}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:underline block text-xs truncate"
                    >
                      📎 {att.name || `Attachment #${idx + 1}`}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
              <Button size="sm" onClick={() => setIsDetailOpen(false)}>
                Close Details
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Credit Confirmation Modal */}
      {isApproveOpen && selectedReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Approve Wallet Credit
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsApproveOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-[rgba(13,92,83,0.2)] border border-[rgba(13,92,83,0.3)] text-emerald-300 space-y-2">
              <p className="font-semibold">Confirm ₹100 Wallet Credit Settlement</p>
              <p className="text-[11px] text-slate-700 dark:text-white/70">
                You are approving a ₹100 referral wallet credit for <strong className="text-slate-900 dark:text-white">Dr. {selectedReferral.fromDoctorName}</strong> for referring patient <strong className="text-slate-900 dark:text-white">{selectedReferral.patient?.name || 'Patient'}</strong>.
              </p>
            </div>

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">
                {actionError}
              </div>
            )}

            {actionSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-[rgba(16,185,129,0.3)] text-emerald-400 text-xs font-semibold">
                {actionSuccess}
              </div>
            )}

            {!actionSuccess && (
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
                <Button variant="outline" size="sm" onClick={() => setIsApproveOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleExecuteApprove} disabled={actionLoading} className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                  {actionLoading ? 'Processing Credit...' : 'Confirm ₹100 Credit'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dispute Confirmation Modal */}
      {isDisputeOpen && selectedReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-[#FF5A36] flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" />
                Dispute & Reverse Referral Credit
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsDisputeOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] space-y-1">
              <p className="font-semibold">Confirm Dispute Action</p>
              <p className="text-[11px] text-slate-700 dark:text-white/70">
                This will mark the referral from <strong className="text-slate-900 dark:text-white">Dr. {selectedReferral.fromDoctorName}</strong> as disputed and reverse any settled wallet credit.
              </p>
            </div>

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">
                {actionError}
              </div>
            )}

            {actionSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-[rgba(16,185,129,0.3)] text-emerald-400 text-xs font-semibold">
                {actionSuccess}
              </div>
            )}

            {!actionSuccess && (
              <form onSubmit={handleExecuteDispute} className="space-y-4">
                <div>
                  <label className="block text-slate-700 dark:text-white/70 font-semibold mb-1">Reason for Dispute / Reversal</label>
                  <Input
                    type="text"
                    placeholder="Suspicious volume / patient visit invalid..."
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsDisputeOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="destructive" size="sm" disabled={actionLoading}>
                    {actionLoading ? 'Reversing Credit...' : 'Confirm Dispute'}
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

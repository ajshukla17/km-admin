'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Ticket,
  IndianRupee,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Tag,
  Download,
  Eye,
  CreditCard,
  Mail,
  Phone,
  Calendar,
  X,
  AlertCircle,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { eventsApi } from '@/lib/api/events';
import {
  EventPaymentItem,
  EventPaymentsPagination,
  EventPaymentsSummary,
  EventPaymentStatus,
} from '@/types/events';
import { formatCurrency } from '@/lib/utils';

const PURPOSE_FILTERS = [
  { id: 'all', label: 'All Cashfree' },
  { id: 'camp', label: 'Screening Camp' },
  { id: 'appointment', label: 'Appointments' },
  { id: 'video', label: 'Video Consult' },
  { id: 'lab', label: 'Lab Tests' },
  { id: 'consultation', label: 'Consultations' },
];

const STATUS_FILTERS = [
  { id: 'all', label: 'All Statuses' },
  { id: 'paid', label: 'Paid' },
  { id: 'created', label: 'Pending' },
  { id: 'failed', label: 'Failed' },
  { id: 'refunded', label: 'Refunded' },
];

function formatDateTimeIST(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusBadge(status: EventPaymentStatus) {
  switch (status) {
    case 'paid':
      return (
        <Badge variant="live" showDot>
          Paid
        </Badge>
      );
    case 'created':
      return (
        <Badge variant="warning" showDot>
          Pending
        </Badge>
      );
    case 'failed':
      return <Badge variant="destructive">Failed</Badge>;
    case 'refunded':
      return <Badge variant="info">Refunded</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function getPurposeBadge(purpose: string) {
  switch (purpose) {
    case 'camp':
      return <Badge variant="finance">Event Camp</Badge>;
    case 'lab':
      return <Badge variant="info">Lab</Badge>;
    case 'video':
      return <Badge variant="track">Video</Badge>;
    case 'appointment':
      return <Badge variant="secondary">Appointment</Badge>;
    default:
      return <Badge variant="outline">{purpose}</Badge>;
  }
}

export default function AdminEventsPage() {
  const [payments, setPayments] = useState<EventPaymentItem[]>([]);
  const [summary, setSummary] = useState<EventPaymentsSummary | null>(null);
  const [pagination, setPagination] = useState<EventPaymentsPagination>({
    total: 0,
    page: 1,
    limit: 15,
    totalPages: 1,
  });

  const [purposeFilter, setPurposeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const [importOrderId, setImportOrderId] = useState('');
  const [isImportingOrder, setIsImportingOrder] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<EventPaymentItem | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadPayments = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      setError(null);
      try {
        const res = await eventsApi.getPayments({
          page,
          limit: 15,
          status: statusFilter,
          purpose: purposeFilter,
          search: debouncedSearch,
        });
        setPayments(res.payments || []);
        setSummary(res.summary || null);
        setPagination(
          res.pagination || {
            total: 0,
            page: 1,
            limit: 15,
            totalPages: 1,
          }
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to fetch Cashfree payments.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [page, statusFilter, purposeFilter, debouncedSearch]
  );

  useEffect(() => {
    let active = true;
    eventsApi
      .getPayments({
        page,
        limit: 15,
        status: statusFilter,
        purpose: purposeFilter,
        search: debouncedSearch,
      })
      .then((res) => {
        if (!active) return;
        setPayments(res.payments || []);
        setSummary(res.summary || null);
        setPagination(
          res.pagination || {
            total: 0,
            page: 1,
            limit: 15,
            totalPages: 1,
          }
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to fetch Cashfree payments.'
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, statusFilter, purposeFilter, debouncedSearch]);

  const handleSyncCashfree = async (orderId?: string) => {
    if (orderId) setVerifyingOrderId(orderId);
    else setIsSyncing(true);
    setError(null);
    setSyncNotice(null);

    try {
      const result = await eventsApi.syncPayments(orderId);
      setSyncNotice(
        orderId
          ? `Verified Cashfree order ${orderId}: ${result.updatedCount ? 'status updated' : 'already up to date'} (${result.paidCount ? 'PAID' : 'checked'}).`
          : `Synced ${result.checked} pending Cashfree order(s): ${result.updatedCount} updated, ${result.paidCount} confirmed paid.`
      );
      await loadPayments(true);
      if (orderId && selectedPayment?.cashfreeOrderId === orderId) {
        const refreshed = await eventsApi.getPayments({
          page: 1,
          limit: 1,
          search: orderId,
        });
        if (refreshed.payments[0]) {
          setSelectedPayment(refreshed.payments[0]);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Cashfree synchronization failed.'
      );
    } finally {
      setIsSyncing(false);
      setVerifyingOrderId(null);
    }
  };

  const handleImportOrderId = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = importOrderId.trim();
    if (!cleanId) return;
    setIsImportingOrder(true);
    try {
      await handleSyncCashfree(cleanId);
      setImportOrderId('');
    } finally {
      setIsImportingOrder(false);
    }
  };

  const handleCopyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(value);
      setTimeout(() => setCopiedId((prev) => (prev === value ? null : prev)), 1500);
    } catch {
      // Clipboard blocked in non-HTTPS or denied context
    }
  };

  const handleExportCsv = () => {
    if (payments.length === 0) return;
    const headers = [
      'Event Name',
      'Purpose',
      'Customer Name',
      'Email',
      'Phone',
      'Cashfree Order ID',
      'Cashfree Payment ID',
      'Amount (INR)',
      'Coupon',
      'Discount (INR)',
      'Method',
      'Status',
      'Cashfree Status',
      'Paid At',
      'Created At',
    ];
    const escapeCell = (val: unknown) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = payments.map((p) =>
      [
        p.eventName,
        p.purpose,
        p.customerName,
        p.customerEmail,
        p.customerPhone,
        p.cashfreeOrderId,
        p.cashfreePaymentId || '',
        p.amount,
        p.couponCode || '',
        p.discountAmount || 0,
        p.paymentMethod || '',
        p.status,
        p.cfOrderStatus || '',
        p.paidAt || '',
        p.createdAt,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `knockmedic-cashfree-events-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events & Cashfree Payments"
        subtitle="Real-time ledger of every user payment processed via Cashfree across screening camps, appointments, video visits, and diagnostic bookings."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            {summary && (
              <Badge
                variant={summary.gatewayConfigured ? 'live' : 'warning'}
                showDot={summary.gatewayConfigured}
                className="h-9 px-3.5 text-xs"
              >
                {summary.gatewayConfigured
                  ? 'Cashfree Gateway Ready'
                  : 'Gateway Keys Unset'}
              </Badge>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={payments.length === 0}
              className="h-9 rounded-xl gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => loadPayments(true)}
              disabled={isLoading || isSyncing}
              className="h-9 rounded-xl gap-1.5"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
              Reload
            </Button>

            <Button
              size="sm"
              onClick={() => handleSyncCashfree()}
              disabled={isSyncing || !summary?.gatewayConfigured}
              className="h-9 rounded-xl gap-1.5"
            >
              <ShieldCheck
                className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`}
              />
              {isSyncing ? 'Syncing Cashfree...' : 'Sync with Cashfree'}
            </Button>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-medium"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-500 hover:text-rose-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {syncNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-[#0D5C53] dark:text-emerald-300 text-xs font-medium"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {syncNotice}
          </span>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            className="text-emerald-700 dark:text-emerald-400 hover:opacity-75"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {isLoading && !summary ? (
          <>
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
          </>
        ) : (
          <>
            <StatCard
              title="Total Cashfree Revenue"
              value={formatCurrency(summary?.totalCollectedAmount ?? 0)}
              icon={IndianRupee}
              glowColor="emerald"
              trend={{
                value: `${summary?.paidCount ?? 0} Paid Orders`,
                positive: true,
              }}
              description="Verified Cashfree collections across all modules"
            />
            <StatCard
              title="Screening Camp Collections"
              value={formatCurrency(summary?.campPaidAmount ?? 0)}
              icon={Ticket}
              glowColor="brand"
              trend={{
                value: `${summary?.campPaidCount ?? 0} Confirmed`,
                positive: true,
              }}
              description={`${summary?.campTotalOrders ?? 0} total camp orders initiated`}
            />
            <StatCard
              title="Pending Verification"
              value={summary?.pendingCount ?? 0}
              icon={Clock}
              glowColor="amber"
              trend={{
                value:
                  (summary?.pendingCount ?? 0) > 0
                    ? 'Sync Recommended'
                    : 'All Clear',
                positive: (summary?.pendingCount ?? 0) === 0,
              }}
              description="Orders awaiting payment confirmation or expiry"
            />
            <StatCard
              title="Discounts & Failed Orders"
              value={formatCurrency(summary?.totalDiscountAmount ?? 0)}
              icon={Tag}
              glowColor="info"
              trend={{
                value: `${summary?.failedCount ?? 0} Failed / Refund`,
                positive: (summary?.failedCount ?? 0) === 0,
              }}
              description={`Out of ${summary?.totalOrders ?? 0} Cashfree gateway orders`}
            />
          </>
        )}
      </div>

      {/* Filters & Search Toolbar */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Purpose Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {PURPOSE_FILTERS.map((tab) => {
                const active = purposeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPurposeFilter(tab.id);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0D5C53] text-white shadow-xs'
                        : 'bg-slate-100/90 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search attendee, order ID, phone, coupon..."
                className="pl-10 h-9.5 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/6">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                Status:
              </span>
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st.id);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 text-[#0D5C53] dark:text-emerald-300 border border-emerald-500/30'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-800 dark:hover:text-white border border-transparent'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              {summary?.gatewayConfigured && (
                <form
                  onSubmit={handleImportOrderId}
                  className="flex items-center gap-1.5"
                >
                  <Input
                    type="text"
                    value={importOrderId}
                    onChange={(e) => setImportOrderId(e.target.value)}
                    placeholder="Import past Cashfree Order ID..."
                    className="h-8 w-52 text-[11px] font-mono"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    disabled={!importOrderId.trim() || isImportingOrder}
                    className="h-8 px-2.5 text-[11px] shrink-0"
                  >
                    {isImportingOrder ? 'Fetching...' : 'Fetch Order'}
                  </Button>
                </form>
              )}

              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total Matching:{' '}
                <strong className="text-slate-900 dark:text-white tabular-nums">
                  {pagination.total}
                </strong>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cashfree Payments Ledger Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No Cashfree Event Payments Found"
            description={
              debouncedSearch || statusFilter !== 'all' || purposeFilter !== 'all'
                ? 'No Cashfree transactions match your active filters. Try resetting filters or syncing with Cashfree.'
                : 'Completed and initiated Cashfree user payments will appear here automatically.'
            }
            actionLabel={
              statusFilter !== 'all' || purposeFilter !== 'all' || searchInput
                ? 'Reset Filters'
                : undefined
            }
            onAction={() => {
              setPurposeFilter('all');
              setStatusFilter('all');
              setSearchInput('');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/8 bg-slate-50/90 dark:bg-white/[0.03] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Event &amp; Purpose</th>
                  <th className="py-3.5 px-4">Attendee / Customer</th>
                  <th className="py-3.5 px-4">Cashfree Order / Payment ID</th>
                  <th className="py-3.5 px-4">Amount &amp; Coupon</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
                {payments.map((payment) => {
                  const isCopiedOrder = copiedId === payment.cashfreeOrderId;
                  const isVerifyingRow =
                    verifyingOrderId === payment.cashfreeOrderId;

                  return (
                    <tr
                      key={payment._id}
                      className="hover:bg-emerald-50/40 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-4 px-5 align-top">
                        <div className="font-semibold text-slate-900 dark:text-white leading-snug max-w-[230px]">
                          {payment.eventName}
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          {getPurposeBadge(payment.purpose)}
                          {payment.paymentMethod && (
                            <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/[0.06] px-1.5 py-0.5 rounded">
                              {payment.paymentMethod}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {payment.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {payment.customerEmail}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {payment.customerPhone}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200 bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10 px-2.5 py-1 rounded-lg">
                          <span className="truncate max-w-[165px]">
                            {payment.cashfreeOrderId}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(payment.cashfreeOrderId)}
                            title="Copy Cashfree Order ID"
                            className="text-slate-400 hover:text-[#0D5C53] dark:hover:text-emerald-400 cursor-pointer"
                          >
                            {isCopiedOrder ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        {payment.cashfreePaymentId && (
                          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                            CF Pay ID: {payment.cashfreePaymentId}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <p className="font-bold text-sm text-slate-900 dark:text-white font-mono tabular-nums">
                          {formatCurrency(payment.amount)}
                        </p>
                        {payment.couponCode && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/25 px-2 py-0.5 rounded-full">
                            <Tag className="h-2.5 w-2.5" />
                            {payment.couponCode}
                            {payment.discountAmount > 0 &&
                              ` (-${formatCurrency(payment.discountAmount)})`}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="space-y-1">
                          {getStatusBadge(payment.status)}
                          {payment.cfOrderStatus && (
                            <p className="text-[10px] font-mono uppercase text-slate-400">
                              CF: {payment.cfOrderStatus}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <p className="text-slate-700 dark:text-slate-200 font-medium">
                          {formatDateTimeIST(payment.paidAt || payment.createdAt)}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {payment.paidAt ? 'Paid timestamp' : 'Created'}
                        </p>
                      </td>

                      <td className="py-4 px-5 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {summary?.gatewayConfigured &&
                            payment.status === 'created' && (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isVerifyingRow}
                                onClick={() =>
                                  handleSyncCashfree(payment.cashfreeOrderId)
                                }
                                className="h-8 px-2.5 text-[11px]"
                              >
                                <RefreshCw
                                  className={`h-3 w-3 mr-1 ${
                                    isVerifyingRow ? 'animate-spin' : ''
                                  }`}
                                />
                                Verify
                              </Button>
                            )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedPayment(payment)}
                            className="h-8 px-2.5 text-[11px]"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Receipt
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Server-Side Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-200/75 dark:border-white/8 bg-slate-50/60 dark:bg-white/[0.02] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Page{' '}
              <strong className="text-slate-900 dark:text-white">
                {pagination.page}
              </strong>{' '}
              of{' '}
              <strong className="text-slate-900 dark:text-white">
                {pagination.totalPages}
              </strong>
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                disabled={pagination.page <= 1 || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                disabled={pagination.page >= pagination.totalPages || isLoading}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
              >
                Next
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Transaction Receipt Modal */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/12 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-white/8 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Cashfree Payment Receipt
                  </h3>
                  {getStatusBadge(selectedPayment.status)}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {selectedPayment.eventName}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg"
                onClick={() => setSelectedPayment(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Paid Amount
                </p>
                <p className="text-xl font-extrabold text-[#0D5C53] dark:text-emerald-300 font-mono tabular-nums mt-1">
                  {formatCurrency(selectedPayment.amount)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Gateway Status &amp; Method
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 uppercase">
                  {selectedPayment.cfOrderStatus || selectedPayment.status}
                  {selectedPayment.paymentMethod
                    ? ` · ${selectedPayment.paymentMethod}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 p-4 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/8">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Attendee Details
              </p>
              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                {selectedPayment.customerName}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {selectedPayment.customerEmail}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {selectedPayment.customerPhone}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/6">
                <span className="text-slate-500 dark:text-slate-400">
                  Cashfree Order ID
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyText(selectedPayment.cashfreeOrderId)}
                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-900 dark:text-white hover:text-[#0D5C53] cursor-pointer"
                >
                  {selectedPayment.cashfreeOrderId}
                  <Copy className="h-3 w-3 text-slate-400" />
                </button>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/6">
                <span className="text-slate-500 dark:text-slate-400">
                  Cashfree Payment ID
                </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {selectedPayment.cashfreePaymentId || '—'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/6">
                <span className="text-slate-500 dark:text-slate-400">
                  Promo / Coupon Applied
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedPayment.couponCode
                    ? `${selectedPayment.couponCode} (-${formatCurrency(selectedPayment.discountAmount)})`
                    : 'None'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Paid / Created Timestamp
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {formatDateTimeIST(
                    selectedPayment.paidAt || selectedPayment.createdAt
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-white/8">
              {summary?.gatewayConfigured && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    verifyingOrderId === selectedPayment.cashfreeOrderId
                  }
                  onClick={() =>
                    handleSyncCashfree(selectedPayment.cashfreeOrderId)
                  }
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 mr-1.5 ${
                      verifyingOrderId === selectedPayment.cashfreeOrderId
                        ? 'animate-spin'
                        : ''
                    }`}
                  />
                  Verify Live with Cashfree
                </Button>
              )}
              <Button size="sm" onClick={() => setSelectedPayment(null)}>
                Close Receipt
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

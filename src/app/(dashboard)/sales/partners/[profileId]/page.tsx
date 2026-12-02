'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Users,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  Clock,
  CheckCircle2,
  TrendingUp,
  Wallet,
  AlertCircle,
  RefreshCw,
  Building2,
  AlertTriangle,
  BadgeDollarSign,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { salesApi, PartnerDetailResponse } from '@/lib/api/sales';
import { formatCurrency, formatDate } from '@/lib/utils';

function getInitials(name?: string): string {
  if (!name) return 'PT';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getLeadStatusBadge(status: string) {
  switch (status) {
    case 'service_completed':
    case 'approved':
    case 'paid':
      return <Badge variant="default">{status.replace('_', ' ')}</Badge>;
    case 'rejected':
      return <Badge variant="destructive">Rejected</Badge>;
    case 'appointment_scheduled':
    case 'patient_contacted':
      return <Badge variant="secondary">{status.replace('_', ' ')}</Badge>;
    case 'submitted':
    case 'verification_pending':
    case 'commission_review':
    default:
      return <Badge variant="warning">{status.replace('_', ' ')}</Badge>;
  }
}

function getCommissionStatusBadge(status?: string) {
  if (!status) return <span className="text-xs text-slate-400">—</span>;
  switch (status) {
    case 'paid':
      return <Badge variant="default">Paid</Badge>;
    case 'approved':
      return <Badge variant="default">Approved</Badge>;
    case 'pending':
    case 'under_review':
      return <Badge variant="warning">{status.replace('_', ' ')}</Badge>;
    case 'cancelled':
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export default function PartnerDetailPage() {
  const params = useParams<{ profileId: string }>();
  const profileId = params?.profileId;

  const [detail, setDetail] = useState<PartnerDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!profileId) return;
    setRefreshing(true);
    setError(null);
    try {
      const data = await salesApi.getPartnerDetail(profileId);
      setDetail(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch partner details';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profileId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-36 mb-4" />
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="space-y-6">
        <Link href="/sales/partners">
          <Button variant="ghost" size="sm" className="text-xs">
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Back to Partner Directory
          </Button>
        </Link>
        <EmptyState
          icon={AlertCircle}
          title="Partner Profile Not Found"
          description={error || "Could not retrieve the requested partner profile."}
          actionLabel="Retry"
          onAction={fetchDetail}
        />
      </div>
    );
  }

  const { profile, stats, recentLeads, commissions } = detail;

  // Calculate detailed commission breakdown
  let pendingAmount = 0;
  let approvedAmount = 0;
  let paidAmount = 0;

  commissions.forEach((c) => {
    const val = Number(c.finalAmount ?? c.calculatedAmount ?? 0);
    if (c.status === 'paid') paidAmount += val;
    else if (c.status === 'approved') approvedAmount += val;
    else if (c.status === 'pending' || c.status === 'under_review') pendingAmount += val;
  });

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between pb-2">
        <Link href="/sales/partners">
          <Button variant="ghost" size="sm" className="text-xs text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Back to Partner Directory
          </Button>
        </Link>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchDetail}
          disabled={refreshing}
          className="text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left: Avatar + Identity */}
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#0D5C53] to-[#1A7A6F] text-white font-bold text-xl flex items-center justify-center shadow-lg shadow-[#0D5C53]/25 shrink-0 border border-slate-200 dark:border-white/10">
                {getInitials(profile.fullName)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {profile.fullName}
                  </h1>
                  <span className="font-mono text-xs text-slate-600 dark:text-white/60 bg-slate-50/90 dark:bg-white/[0.05] px-2 py-0.5 rounded border border-slate-200 dark:border-white/10">
                    {profile.employeeCode || 'KM-SLS-000000'}
                  </span>
                  <Badge variant="default" className="text-[10px] uppercase">
                    {profile.role.replace('sales_', '')}
                  </Badge>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    profile.status === 'active'
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-[#10B981] border border-[rgba(16,185,129,0.3)]'
                      : 'bg-slate-50/90 dark:bg-white/[0.05] text-slate-600 dark:text-white/60 border border-slate-200 dark:border-white/10'
                  }`}>
                    {profile.status}
                  </span>
                </div>

                {/* Contact information details */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-white/50 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                    {profile.phone}
                  </span>
                  {profile.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                      {profile.email}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                    {profile.territory || 'Unassigned'}
                  </span>
                  {profile.joinedAt && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                      Joined {formatDate(profile.joinedAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Bank / UPI verification indicator */}
            <div className="flex flex-col items-start md:items-end gap-1 text-xs border-t md:border-t-0 pt-3 md:pt-0 border-slate-200/85 dark:border-white/[0.08]">
              <span className="text-slate-500 dark:text-white/40 text-[11px] font-medium">Payout Destination:</span>
              <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                {profile.bankDetails?.bankName || profile.bankDetails?.upiId
                  ? `${profile.bankDetails?.bankName || 'UPI'} •••• ${profile.bankDetails?.accountNumber?.slice(-4) || ''}`
                  : 'Direct Settlement'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5 Key Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          description="Submitted referrals"
          icon={FileText}
          glowColor="blue"
        />
        <StatCard
          title="Active Leads"
          value={stats.activeLeads}
          description="In-progress consultations"
          icon={Clock}
          glowColor="amber"
        />
        <StatCard
          title="Completed"
          value={stats.completedLeads}
          description="Successfully fulfilled"
          icon={CheckCircle2}
          glowColor="emerald"
        />
        <StatCard
          title="Conversion Rate"
          value={`${stats.conversionRate}%`}
          description="Fulfillment efficiency"
          icon={TrendingUp}
          glowColor="emerald"
        />
        <StatCard
          title="Total Earned"
          value={formatCurrency(stats.totalEarned)}
          description="Settled commissions"
          icon={Wallet}
          glowColor="emerald"
        />
      </div>

      {/* Commission Summary Card */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-200/70 dark:border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <BadgeDollarSign className="h-4 w-4 text-[#10B981]" />
                Commission Ledger Summary
              </CardTitle>
              <CardDescription className="text-xs">
                Accrued earnings across all consultation verification states.
              </CardDescription>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-white/50">
              {commissions.length} transaction{commissions.length === 1 ? '' : 's'}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-[rgba(245,158,11,0.25)] text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Pending Verification
              </span>
              <p className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                {formatCurrency(pendingAmount)}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-white/40 mt-0.5">Awaiting manager/coordinator signoff</p>
            </div>

            <div className="p-4 rounded-xl bg-[rgba(15,119,255,0.1)] border border-[rgba(15,119,255,0.25)] text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F77FF]">
                Approved (Ready to Pay)
              </span>
              <p className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                {formatCurrency(approvedAmount)}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-white/40 mt-0.5">Eligible for next payout batch</p>
            </div>

            <div className="p-4 rounded-xl bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.25)] text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#10B981]">
                Settled & Paid
              </span>
              <p className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                {formatCurrency(paidAmount)}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-white/40 mt-0.5">Transferred via bank / UPI</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Leads Table */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-200/70 dark:border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#10B981]" />
                Recent Patient Referrals (Last 20)
              </CardTitle>
              <CardDescription className="text-xs">
                History of leads submitted by this sales officer.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-white/40">
              No patient leads have been submitted by this partner yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200/70 dark:border-white/[0.06] bg-slate-50/90 dark:bg-white/[0.05] text-[10px] font-semibold uppercase text-slate-500 dark:text-white/40 tracking-wider">
                    <th className="py-3 px-4">Lead ID</th>
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Urgency</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Submitted Date</th>
                    <th className="py-3 px-4">Commission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {recentLeads.map((lead) => {
                    // Match linked commission if exists
                    const linkedComm = commissions.find(
                      (c) => c.leadId?._id === lead._id || c.leadId?.leadId === lead.leadId
                    );

                    return (
                      <tr
                        key={lead._id}
                        className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-[#10B981]">
                          {lead.leadId}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {lead.patientName}
                          </p>
                          {lead.patientCity && (
                            <p className="text-[10px] text-slate-500 dark:text-white/40">{lead.patientCity}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700 dark:text-white/70">
                          {lead.serviceCategory}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              lead.urgency === 'urgent'
                                ? 'bg-rose-50 dark:bg-rose-500/15 text-[#FF5A36] border border-[rgba(255,90,54,0.3)]'
                                : 'bg-slate-50/90 dark:bg-white/[0.05] text-slate-500 dark:text-white/50 border border-slate-200 dark:border-white/10'
                            }`}
                          >
                            {lead.urgency || 'normal'}
                          </span>
                        </td>
                        <td className="py-3 px-4">{getLeadStatusBadge(lead.status)}</td>
                        <td className="py-3 px-4 text-slate-500 dark:text-white/50">
                          {formatDate(lead.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          {linkedComm ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                                {formatCurrency(linkedComm.finalAmount ?? linkedComm.calculatedAmount)}
                              </span>
                              {getCommissionStatusBadge(linkedComm.status)}
                            </div>
                          ) : (
                            <span className="text-slate-500 dark:text-white/40 text-[11px]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

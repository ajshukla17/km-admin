'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Filter,
  RefreshCw,
  MapPin,
  Clock,
  ArrowRight,
  TrendingUp,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  FileText,
  UserPlus,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { salesApi, PartnerStatsItem } from '@/lib/api/sales';
import { formatCurrency } from '@/lib/utils';

function getInitials(name?: string): string {
  if (!name) return 'PT';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatRelativeDays(dateStr?: string | null): string {
  if (!dateStr) return 'No leads submitted';
  const d = new Date(dateStr);
  const diffMs = Date.now() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Last lead: Today';
  if (diffDays === 1) return 'Last lead: Yesterday';
  return `Last lead: ${diffDays} days ago`;
}

function getRoleLabel(role: string): string {
  switch (role) {
    case 'sales_partner':
      return 'Partner';
    case 'sales_coordinator':
      return 'Coordinator';
    case 'sales_manager':
      return 'Manager';
    case 'sales_finance':
      return 'Finance';
    case 'sales_super_admin':
      return 'Super Admin';
    default:
      return role;
  }
}

export default function PartnersDirectoryPage() {
  const [partners, setPartners] = useState<PartnerStatsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('sales_partner');
  const [territoryFilter, setTerritoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Invite Modal States
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteFullName, setInviteFullName] = useState('');
  const [inviteGoogleEmail, setInviteGoogleEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('sales_partner');
  const [inviteTerritory, setInviteTerritory] = useState('');
  const [inviteManagerId, setInviteManagerId] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fetchPartners = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await salesApi.getPartnerStats({
        role: roleFilter,
        territory: territoryFilter,
        status: statusFilter,
        search: search.trim() || undefined,
        page,
        limit: 12,
      });

      setPartners(res.partners);
      setTotalPages(res.totalPages || 1);
      setTotalRecords(res.total || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch partner directory';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [roleFilter, territoryFilter, statusFilter, search, page]);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  // Reset to page 1 on filter changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoleFilter(e.target.value);
    setPage(1);
  };

  const handleTerritoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTerritoryFilter(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteFullName.trim() || !inviteGoogleEmail.trim()) {
      setInviteError('Full Name and Gmail Address are required.');
      return;
    }

    setInviteLoading(true);
    setInviteError(null);

    try {
      await salesApi.inviteSalesMember({
        fullName: inviteFullName.trim(),
        googleEmail: inviteGoogleEmail.trim().toLowerCase(),
        role: inviteRole,
        territory: inviteTerritory.trim() || undefined,
        managerId: inviteManagerId.trim() || undefined,
      });

      const roleLabel = getRoleLabel(inviteRole);
      setSuccessToast(
        `${inviteFullName.trim()} invited as ${roleLabel}. They can now login with ${inviteGoogleEmail.trim().toLowerCase()} via Google.`
      );
      setIsInviteModalOpen(false);
      setInviteFullName('');
      setInviteGoogleEmail('');
      setInviteRole('sales_partner');
      setInviteTerritory('');
      setInviteManagerId('');
      fetchPartners();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : '';
      if (
        errorMsg.includes('409') ||
        errorMsg.toLowerCase().includes('already registered') ||
        errorMsg.toLowerCase().includes('conflict')
      ) {
        setInviteError('This Gmail is already registered.');
      } else {
        setInviteError(errorMsg || 'Failed to send invite. Please try again.');
      }
    } finally {
      setInviteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Partner Directory"
        description="Comprehensive overview of field partners, consultation conversions, and performance metrics."
        action={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPartners}
              disabled={refreshing}
              className="text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setIsInviteModalOpen(true);
                setInviteError(null);
              }}
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
            >
              <UserPlus className="h-3.5 w-3.5 mr-1.5" />
              + Invite Sales Member
            </Button>
            <Link href="/sales">
              <Button variant="ghost" size="sm" className="text-xs text-slate-600 dark:text-slate-400">
                ← Overview
              </Button>
            </Link>
          </div>
        }
      />

      {/* Success Toast Banner */}
      {successToast && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between shadow-xs animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-medium">{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="p-1 rounded-md text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <Input
                placeholder="Search name or employee code..."
                value={search}
                onChange={handleSearchChange}
                className="pl-9 text-xs h-9"
              />
            </div>

            {/* Role filter */}
            <div>
              <select
                value={roleFilter}
                onChange={handleRoleChange}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-white/[0.06] px-3 py-1 text-xs text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
              >
                <option value="sales_partner" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Role: Partners Only</option>
                <option value="sales_coordinator" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Role: Coordinators</option>
                <option value="sales_manager" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Role: Managers</option>
                <option value="sales_finance" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Role: Finance</option>
                <option value="sales_super_admin" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Role: Super Admin</option>
                <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Role: All Roles</option>
              </select>
            </div>

            {/* Territory filter */}
            <div>
              <select
                value={territoryFilter}
                onChange={handleTerritoryChange}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-white/[0.06] px-3 py-1 text-xs text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
              >
                <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Territory: All Regions</option>
                <option value="Mumbai South" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Mumbai South</option>
                <option value="Mumbai North" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Mumbai North</option>
                <option value="Delhi NCR" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Delhi NCR</option>
                <option value="Bangalore Central" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Bangalore Central</option>
                <option value="Pune Metro" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Pune Metro</option>
              </select>
            </div>

            {/* Status filter */}
            <div>
              <select
                value={statusFilter}
                onChange={handleStatusChange}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-white/[0.06] px-3 py-1 text-xs text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
              >
                <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Status: All Statuses</option>
                <option value="active" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Active</option>
                <option value="pending_activation" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Awaiting First Login</option>
                <option value="inactive" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Inactive</option>
                <option value="suspended" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Suspended</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchPartners} className="text-xs text-rose-600">
            Retry
          </Button>
        </div>
      )}

      {/* Grid of Partner Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-16 w-full mb-3" />
              <Skeleton className="h-2 w-full mb-2" />
              <Skeleton className="h-4 w-28" />
            </Card>
          ))}
        </div>
      ) : partners.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No partners found"
          description="No sales profiles match the current filter criteria or search query."
          actionLabel="Clear All Filters"
          onAction={() => {
            setSearch('');
            setRoleFilter('sales_partner');
            setTerritoryFilter('all');
            setStatusFilter('all');
            setPage(1);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {partners.map((partner) => {
            const completionPercent =
              partner.totalLeads > 0
                ? Math.min(100, Math.round((partner.completedLeads / partner.totalLeads) * 100))
                : 0;

            return (
              <Card
                key={partner._id}
                className="overflow-hidden border-slate-200/85 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.03] hover:border-[rgba(13,92,83,0.5)] transition-all group flex flex-col justify-between"
              >
                <CardContent className="p-5 space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 rounded-full bg-emerald-50 dark:bg-[rgba(13,92,83,0.25)] text-[#1A7A6F] font-bold text-sm flex items-center justify-center shrink-0 border border-[rgba(13,92,83,0.3)] shadow-xs">
                        {getInitials(partner.fullName)}
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover:text-[#1A7A6F] transition-colors">
                          {partner.fullName}
                        </h2>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-white/40 truncate">
                          {partner.employeeCode || 'KM-SLS-000000'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant="default" className="text-[10px] px-2 py-0.5">
                        {getRoleLabel(partner.role)}
                      </Badge>
                      {partner.isGoogleLinked === false && partner.status === 'pending_activation' ? (
                        <Badge variant="warning" className="text-[10px] px-2 py-0.5">
                          Awaiting Login
                        </Badge>
                      ) : (
                        <span className="text-[10px] text-slate-500 dark:text-white/40 capitalize">
                          {partner.status}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Territory & Contact */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 dark:text-white/30 shrink-0" />
                    <span className="truncate">{partner.territory || 'Global / Unassigned'}</span>
                  </div>

                  {/* 4 Stats Grid */}
                  <div className="grid grid-cols-4 gap-2 p-2.5 rounded-lg bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] text-center">
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-medium">Leads</p>
                      <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                        {partner.totalLeads}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-medium">Done</p>
                      <p className="text-xs font-bold text-[#10B981] mt-0.5">
                        {partner.completedLeads}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-medium">Conv %</p>
                      <p className="text-xs font-bold text-[#1A7A6F] mt-0.5">
                        {partner.conversionRate}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-medium">Earned</p>
                      <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                        {formatCurrency(partner.totalEarned)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar: Completed / Total */}
                  <div className="space-y-1">
                    <div className="w-full bg-slate-100/90 dark:bg-white/[0.06] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#10B981] h-full rounded-full transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-white/40">
                      <span>{formatRelativeDays(partner.lastLeadAt)}</span>
                      <span>{completionPercent}% completed</span>
                    </div>
                  </div>
                </CardContent>

                {/* Footer View Link */}
                <div className="px-5 py-3 border-t border-slate-200/70 dark:border-white/[0.06] bg-transparent flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Active Leads: <strong className="text-slate-700 dark:text-slate-300">{partner.activeLeads}</strong>
                  </span>
                  <Link
                    href={`/sales/partners/${partner._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 group-hover:translate-x-0.5 transition-all"
                  >
                    <span>View Detail</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">
            Showing Page <strong className="text-slate-900 dark:text-slate-100">{page}</strong> of{' '}
            <strong className="text-slate-900 dark:text-slate-100">{totalPages}</strong> ({totalRecords} partners)
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="text-xs"
            >
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="text-xs"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      )}
      {/* Invite Member Modal Dialog */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs animate-in zoom-in-95 duration-150 my-8 text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#10B981]" />
                Invite Sales Team Member
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsInviteModalOpen(false);
                  setInviteError(null);
                }}
                className="h-7 w-7 p-0 text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white"
              >
                ✕
              </Button>
            </div>

            {inviteError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-[rgba(255,90,54,0.3)] text-[#FF5A36] text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{inviteError}</span>
              </div>
            )}

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-700 dark:text-white/70 font-semibold mb-1">
                  Full Name <span className="text-[#FF5A36]">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={inviteFullName}
                  onChange={(e) => setInviteFullName(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-white/70 font-semibold mb-1">
                  Gmail Address <span className="text-[#FF5A36]">*</span>
                </label>
                <Input
                  type="email"
                  placeholder="e.g. rajesh@gmail.com"
                  value={inviteGoogleEmail}
                  onChange={(e) => setInviteGoogleEmail(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
                <p className="text-[11px] text-slate-500 dark:text-white/40 mt-1">
                  This exact Gmail ID will be used to login to the Sales Portal
                </p>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-white/70 font-semibold mb-1">
                  Role <span className="text-[#FF5A36]">*</span>
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full h-9 rounded-md border border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-white/[0.06] px-3 py-1 text-xs text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
                >
                  <option value="sales_partner" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Sales Partner</option>
                  <option value="sales_coordinator" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Sales Coordinator</option>
                  <option value="sales_manager" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Sales Manager</option>
                  <option value="sales_finance" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Finance Team</option>
                  <option value="sales_super_admin" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-white/70 font-semibold mb-1">
                  Territory <span className="text-slate-500 dark:text-white/40 font-normal">(Optional)</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Mumbai South, Delhi NCR"
                  value={inviteTerritory}
                  onChange={(e) => setInviteTerritory(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-white/70 font-semibold mb-1">
                  Reporting Manager <span className="text-slate-500 dark:text-white/40 font-normal">(Optional)</span>
                </label>
                <Input
                  type="text"
                  placeholder="Leave blank or enter manager ID"
                  value={inviteManagerId}
                  onChange={(e) => setInviteManagerId(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200/85 dark:border-white/[0.08]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsInviteModalOpen(false);
                    setInviteError(null);
                  }}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={inviteLoading}
                  className="text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white font-semibold"
                >
                  {inviteLoading ? (
                    <>
                      <RefreshCw className="h-3 w-3 mr-1.5 animate-spin" />
                      Sending Invite...
                    </>
                  ) : (
                    'Send Invite'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

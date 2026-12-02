'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  FileText,
  CheckCircle2,
  Wallet,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { salesApi, SalesDashboardStats } from '@/lib/api/sales';
import { formatCurrency } from '@/lib/utils';

export default function SalesOverviewPage() {
  const [stats, setStats] = useState<SalesDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const data = await salesApi.getDashboard();
      setStats(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load sales metrics';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Sales Overview"
        description="Real-time telemetry on field sales partners, generated leads, completed consultations, and payouts."
        action={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchDashboard}
              disabled={refreshing}
              className="text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link href="/sales/partners">
              <Button size="sm" className="text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white shadow-xs">
                <Users className="h-3.5 w-3.5 mr-1.5" />
                Partner Directory
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        }
      />

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchDashboard} className="text-xs text-rose-600">
            Retry
          </Button>
        </div>
      )}

      {/* 4 Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-4 w-28 mb-3" />
              <Skeleton className="h-8 w-20 mb-2" />
              <Skeleton className="h-3 w-36" />
            </Card>
          ))
        ) : (
          <>
            <StatCard
              title="Total Partners"
              value={stats?.totalPartners ?? 0}
              description="Active onboarded field sales partners"
              icon={Users}
              type="users"
            />
            <StatCard
              title="Total Leads"
              value={stats?.totalLeads ?? 0}
              description="Patient referrals submitted across network"
              icon={FileText}
              type="blue"
            />
            <StatCard
              title="Completed Services"
              value={stats?.completedLeads ?? 0}
              description="Consultations verified & fulfilled"
              icon={CheckCircle2}
              type="success"
            />
            <StatCard
              title="Total Paid Out"
              value={formatCurrency(stats?.totalPaid ?? 0)}
              description="Commissions settled to partners"
              icon={Wallet}
              type="revenue"
            />
          </>
        )}
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs hover:border-emerald-500/30 transition-all">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                <Users className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Active Directory
              </span>
            </div>
            <CardTitle className="text-base font-bold mt-3">Partner Network Directory</CardTitle>
            <CardDescription className="text-xs">
              Explore performance metrics, conversion rates, completed leads, and individual earnings by partner.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Link href="/sales/partners">
              <Button variant="outline" size="sm" className="w-full text-xs font-semibold group">
                <span>View Partner Directory</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xs hover:border-teal-500/30 transition-all">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-600 border border-teal-500/20">
                <TrendingUp className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">
                Field Operations
              </span>
            </div>
            <CardTitle className="text-base font-bold mt-3">Pipeline Health & Conversion</CardTitle>
            <CardDescription className="text-xs">
              Overall referral conversion stands at{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {stats?.totalLeads && stats.totalLeads > 0
                  ? `${((stats.completedLeads / stats.totalLeads) * 100).toFixed(1)}%`
                  : '0%'}
              </strong>{' '}
              with {stats?.completedLeads ?? 0} out of {stats?.totalLeads ?? 0} leads fulfilled.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-3">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${
                    stats?.totalLeads && stats.totalLeads > 0
                      ? Math.min(100, Math.round((stats.completedLeads / stats.totalLeads) * 100))
                      : 0
                  }%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{stats?.completedLeads ?? 0} completed</span>
              <span>{stats?.totalLeads ?? 0} total leads</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


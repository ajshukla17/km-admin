'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Activity,
  ShieldAlert,
  CalendarCheck,
  Users,
  RefreshCw,
  ArrowRight,
  Stethoscope,
  FlaskConical,
  CreditCard,
  TrendingUp,
  AlertCircle,
  Wallet,
  Ticket,
  Headset,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { adminApi } from '@/lib/api/admin';
import { DashboardStatsData, ActivityLogItem } from '@/types/admin';
import { useSocket } from '@/hooks/useSocket';

function formatRelativeTime(dateInput: string | Date): string {
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isConnected, status: socketStatus } = useSocket({
    onSosUpdate: () => {
      setStats((prev) =>
        prev
          ? {
              ...prev,
              metrics: {
                ...prev.metrics,
                sosCount: prev.metrics.sosCount + 1,
              },
            }
          : prev
      );
    },
  });

  const loadDashboardStats = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const data = await adminApi.getStats();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load dashboard telemetry.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminApi
      .getStats()
      .then((data) => {
        if (!active) return;
        setStats(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dashboard telemetry.'
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const metrics = stats?.metrics;
  const charts = stats?.charts;
  const activityLog = stats?.activityLog || [];

  const typeIconMap: Record<ActivityLogItem['type'], React.ElementType> = {
    appointment: CalendarCheck,
    user: Users,
    sos: ShieldAlert,
    doctor: Stethoscope,
    lab: FlaskConical,
    system: CreditCard,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time operational telemetry, Cashfree payment streams, emergency dispatch monitoring, and provider onboarding."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              title={`Socket Status: ${socketStatus}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/10 shadow-xs text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {isConnected ? 'Live Socket Connected' : 'Polling Feed'}
            </div>

            <Link href="/events">
              <Button variant="outline" size="sm" className="h-9 rounded-xl gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-[#0D5C53] dark:text-emerald-400" />
                Cashfree Events
              </Button>
            </Link>

            <Button
              size="sm"
              onClick={() => loadDashboardStats(true)}
              disabled={isRefreshing || isLoading}
              className="h-9 rounded-xl gap-1.5"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Refresh Telemetry
            </Button>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 text-sm"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadDashboardStats(true)}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Top 4 Architectural KPI Readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {isLoading ? (
          <>
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
          </>
        ) : (
          <>
            <StatCard
              title="Active SOS Requests"
              value={metrics?.sosCount ?? 0}
              icon={ShieldAlert}
              glowColor="sos"
              trend={{
                value: isConnected ? 'Live Feed' : 'Polling',
                positive: isConnected,
              }}
              description="Live ambulance emergency dispatches & triage"
            />
            <StatCard
              title="Today's Appointments"
              value={metrics?.todayAppointments ?? 0}
              icon={CalendarCheck}
              glowColor="emerald"
              trend={{ value: 'Scheduled', positive: true }}
              description="Active consultations queued for today"
            />
            <StatCard
              title="Pending Verifications"
              value={metrics?.pendingVerifications ?? 0}
              icon={Stethoscope}
              glowColor="amber"
              trend={{
                value:
                  (metrics?.pendingVerifications ?? 0) > 0
                    ? 'Action Required'
                    : 'All Reviewed',
                positive: (metrics?.pendingVerifications ?? 0) === 0,
              }}
              description={`${metrics?.pendingDoctors ?? 0} Docs · ${metrics?.pendingLabs ?? 0} Labs · ${metrics?.pendingHospitals ?? 0} Hosp`}
            />
            <StatCard
              title="New Signups (7 Days)"
              value={metrics?.newSignups ?? 0}
              icon={Users}
              glowColor="info"
              trend={{ value: 'Verified DB', positive: true }}
              description={`Total Registered Patients: ${metrics?.totalPatients ?? 0}`}
            />
          </>
        )}
      </div>

      {/* Main Analytics + Quick Command Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#0D5C53] dark:text-emerald-400" />
                User Onboarding &amp; Growth Velocity
              </CardTitle>
              <CardDescription className="mt-1">
                Platform registration trend sampled over the past 7 days
              </CardDescription>
            </div>
            <Badge variant="live" showDot>
              7-Day Window
            </Badge>
          </CardHeader>
          <CardContent className="h-[300px] pt-2">
            {isLoading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : charts?.userGrowth && charts.userGrowth.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={charts.userGrowth}
                  margin={{ top: 12, right: 12, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="studioGrowthFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="rgba(148, 163, 184, 0.25)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.96)',
                      borderColor: 'rgba(13, 92, 83, 0.18)',
                      borderRadius: '12px',
                      boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.16)',
                      color: '#0F172A',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="signups"
                    stroke="#0D5C53"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#studioGrowthFill)"
                    activeDot={{ r: 5, fill: '#10B981', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No Growth Samples Yet"
                description="Signups over the next week will plot live on this telemetry chart."
              />
            )}
          </CardContent>
        </Card>

        {/* Quick Command Shortcuts */}
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0D5C53] dark:text-emerald-400" />
              Quick Command Modules
            </CardTitle>
            <CardDescription>
              Instant operational shortcuts across the KnockMedic studio
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {[
              {
                href: '/events',
                title: 'Events & Cashfree Payments',
                sub: 'Track Cashfree orders, sync & event passes',
                icon: Ticket,
                tint: 'bg-emerald-50 dark:bg-emerald-500/15 text-[#0D5C53] dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25',
              },
              {
                href: '/verification',
                title: 'Verification Queue',
                sub: `${metrics?.pendingVerifications ?? 0} applications awaiting approval`,
                icon: ShieldAlert,
                tint: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25',
              },
              {
                href: '/enquiries',
                title: 'Patient & SOS Enquiries',
                sub: `${metrics?.sosCount ?? 0} live dispatches & callback queue`,
                icon: Headset,
                tint: 'bg-orange-50 dark:bg-orange-500/15 text-[#FF5A36] border-orange-200/80 dark:border-orange-500/25',
              },
              {
                href: '/appointments',
                title: 'Manage Appointments',
                sub: 'Filter schedules, video visits & status',
                icon: CalendarCheck,
                tint: 'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/25',
              },
              {
                href: '/wallet',
                title: 'Doctor & Lab Wallets',
                sub: 'Inspect balances and payout settlements',
                icon: Wallet,
                tint: 'bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-500/25',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/8 hover:bg-white dark:hover:bg-white/[0.06] hover:border-emerald-500/35 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${item.tint}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0D5C53] dark:group-hover:text-emerald-300 transition-colors truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.sub}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#0D5C53] group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Live Operational Activity Stream */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
          <div>
            <CardTitle>Recent Operational Activity</CardTitle>
            <CardDescription>
              Audit events, provider onboarding, and consultation dispatches
            </CardDescription>
          </div>
          <Badge variant="info">{activityLog.length} Events Logged</Badge>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : activityLog.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No Recent Activity Logged"
              description="System events, registrations, and payments will stream here automatically."
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {activityLog.map((log: ActivityLogItem) => {
                const LogIcon = typeIconMap[log.type] || Activity;
                return (
                  <div
                    key={log.id}
                    className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/8 flex items-center justify-center shrink-0">
                        <LogIcon className="h-4 w-4 text-[#0D5C53] dark:text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {log.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {formatRelativeTime(log.timestamp)}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={log.badgeVariant || 'default'}
                      className="text-[10px] px-2.5 py-0.5 capitalize shrink-0"
                    >
                      {log.badge}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Siren,
  CalendarCheck,
  UserCheck,
  UserPlus,
  ArrowRight,
  TrendingUp,
  Activity,
  CheckCircle2,
  Clock,
  RefreshCw,
  Wallet,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { adminApi } from '@/lib/api/admin';
import { DashboardStatsData, ActivityLogItem } from '@/types/admin';
import { useSocket } from '@/hooks/useSocket';

function formatRelativeTime(dateInput: string | Date): string {
  const d = new Date(dateInput);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHour < 24) return `${diffHour} hr${diffHour > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live Socket callback when an SOS request is created or updated
  const handleSosSocketUpdate = useCallback(() => {
    setStats((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        metrics: {
          ...prev.metrics,
          sosCount: prev.metrics.sosCount + 1,
        },
      };
    });
  }, []);

  const { isConnected, status: socketStatus } = useSocket({
    onSosUpdate: handleSosSocketUpdate,
  });

  const fetchStats = async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const data = await adminApi.getStats();
      setStats(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load dashboard metrics';
      setError(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const metrics = stats?.metrics;
  const charts = stats?.charts;
  const activityLog = stats?.activityLog || [];

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header with Live Socket Status */}
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time operations, emergency dispatch tracking, and provider verification."
        action={
          <div className="flex items-center gap-3">
            {/* Live Socket Connection Badge */}
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium transition-all ${
                isConnected
                  ? 'bg-[rgba(16,185,129,0.15)] border-[rgba(16,185,129,0.3)] text-[#10B981]'
                  : 'bg-[rgba(245,158,11,0.15)] border-[rgba(245,158,11,0.3)] text-[#F59E0B]'
              }`}
              title={`Socket Status: ${socketStatus}`}
            >
              <span className="relative flex h-2 w-2">
                {isConnected && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isConnected ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                  }`}
                />
              </span>
              <span className="hidden sm:inline">
                {isConnected ? 'Live Socket Connected' : 'Reconnecting Feed'}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchStats}
              disabled={isRefreshing}
              className="text-xs h-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
          </div>
        }
      />

      {/* Error Alert if backend fetch failed */}
      {error && (
        <div className="p-4 rounded-xl bg-[rgba(255,90,54,0.15)] border border-[rgba(255,90,54,0.3)] text-[#FF5A36] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchStats} className="h-7 text-xs text-[#FF5A36] underline font-semibold">
            Retry
          </Button>
        </div>
      )}

      {/* Primary KPI Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {isLoading ? (
          <>
            <Skeleton className="h-32 rounded-[14px]" />
            <Skeleton className="h-32 rounded-[14px]" />
            <Skeleton className="h-32 rounded-[14px]" />
            <Skeleton className="h-32 rounded-[14px]" />
          </>
        ) : (
          <>
            <StatCard
              title="Active SOS Requests"
              value={metrics?.sosCount ?? 0}
              description="Live ambulance emergency dispatches"
              icon={Siren}
              type="sos"
              trend={{ value: isConnected ? 'Live Socket' : 'Polling', positive: isConnected }}
            />
            <StatCard
              title="Today's Appointments"
              value={metrics?.todayAppointments ?? 0}
              description="Scheduled consultations for today"
              icon={CalendarCheck}
              type="appointments"
              trend={{ value: 'Scheduled', positive: true }}
            />
            <StatCard
              title="Pending Verifications"
              value={metrics?.pendingVerifications ?? 0}
              description={`${metrics?.pendingDoctors ?? 0} Docs, ${metrics?.pendingLabs ?? 0} Labs, ${metrics?.pendingHospitals ?? 0} Hosp`}
              icon={UserCheck}
              type="verification"
              trend={{ value: 'Action Required', positive: false }}
            />
            <StatCard
              title="New Signups (7 Days)"
              value={metrics?.newSignups ?? 0}
              description={`Total Patients: ${metrics?.totalPatients ?? 0}`}
              icon={UserPlus}
              type="users"
              trend={{ value: 'Real DB Data', positive: true }}
            />
          </>
        )}
      </div>

      {/* Main Analytics Chart & Quick Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Onboarding Trend Chart (2 columns) */}
        <Card className="lg:col-span-2 rounded-[14px] bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#1A7A6F]" />
                User Onboarding & Growth Trend
              </CardTitle>
              <CardDescription className="text-xs">
                Real signup velocity over the past 7 days
              </CardDescription>
            </div>
            <Badge variant="live" className="text-[11px]">
              Last 7 Days
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            {isLoading ? (
              <Skeleton className="h-72 w-full rounded-xl" />
            ) : charts?.userGrowth && charts.userGrowth.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.userGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="signupGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0D5C53" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0D5C53" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0D1117',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="signups"
                      stroke="#0D5C53"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#signupGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState title="No signup trend data" description="User registration history will appear here." />
            )}
          </CardContent>
        </Card>

        {/* Quick Operations Panel */}
        <Card className="flex flex-col justify-between rounded-[14px] bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
          <div>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#1A7A6F]" />
                Quick Admin Actions
              </CardTitle>
              <CardDescription className="text-xs">
                Operational shortcuts & module navigation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/verification" className="block">
                <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] hover:border-[rgba(13,92,83,0.4)] hover:-translate-y-[1px] transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(245,158,11,0.15)] text-[#F59E0B] flex items-center justify-center shrink-0">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white group-hover:text-[#F59E0B] transition-colors">
                        Verification Queue
                      </p>
                      <p className="text-[11px] text-[rgba(255,255,255,0.4)]">
                        {metrics?.pendingVerifications ?? 0} applications pending review
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[rgba(255,255,255,0.3)] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>

              <Link href="/sos" className="block">
                <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] hover:border-[rgba(13,92,83,0.4)] hover:-translate-y-[1px] transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(255,90,54,0.15)] text-[#FF5A36] flex items-center justify-center shrink-0">
                      <Siren className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white group-hover:text-[#FF5A36] transition-colors">
                        SOS Emergency Dispatch
                      </p>
                      <p className="text-[11px] text-[rgba(255,255,255,0.4)]">
                        {metrics?.sosCount ?? 0} active ambulance dispatches
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[rgba(255,255,255,0.3)] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>

              <Link href="/appointments" className="block">
                <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] hover:border-[rgba(13,92,83,0.4)] hover:-translate-y-[1px] transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(13,92,83,0.2)] text-[#1A7A6F] flex items-center justify-center shrink-0">
                      <CalendarCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white group-hover:text-[#1A7A6F] transition-colors">
                        Manage Appointments
                      </p>
                      <p className="text-[11px] text-[rgba(255,255,255,0.4)]">Filter, reschedule or initiate refunds</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[rgba(255,255,255,0.3)] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>

              <Link href="/wallet" className="block">
                <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] hover:border-[rgba(13,92,83,0.4)] hover:-translate-y-[1px] transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(13,92,83,0.2)] text-[#0D5C53] flex items-center justify-center shrink-0">
                      <Wallet className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white group-hover:text-[#1A7A6F] transition-colors">
                        Doctor & Lab Wallets
                      </p>
                      <p className="text-[11px] text-[rgba(255,255,255,0.4)]">Balances and payout requests</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[rgba(255,255,255,0.3)] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Platform Activity Log (Real Database Merged Stream) */}
      <Card className="rounded-[14px] bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1A7A6F]" />
              Recent Operations & Activity Stream
            </CardTitle>
            <CardDescription className="text-xs">
              Live merged stream of bookings, signups, SOS dispatches, and KYC applications
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[11px]">
            {activityLog.length} Events Logged
          </Badge>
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
              title="No recent activity logged"
              description="Platform operations will appear here as users, appointments, and SOS dispatches occur."
            />
          ) : (
            <div className="space-y-3">
              {activityLog.map((log: ActivityLogItem) => {
                const typeIconMap = {
                  appointment: CalendarCheck,
                  user: UserPlus,
                  sos: Siren,
                  doctor: UserCheck,
                  lab: UserCheck,
                  system: CheckCircle2,
                };
                const LogIcon = typeIconMap[log.type] || Activity;

                return (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.05)] text-xs transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-[rgba(255,255,255,0.05)] text-[rgba(255,255,255,0.7)] border border-[rgba(255,255,255,0.08)] shrink-0">
                        <LogIcon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          {log.title}
                        </p>
                        <p className="text-[11px] text-[rgba(255,255,255,0.4)] mt-0.5">
                          {formatRelativeTime(log.timestamp)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={log.badgeVariant || 'default'} className="text-[10px] px-2.5 py-0.5 capitalize">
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

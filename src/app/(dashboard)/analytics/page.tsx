'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  TrendingUp,
  BarChart3,
  DollarSign,
  Download,
  Calendar,
  RefreshCw,
  Users,
  CalendarCheck,
  GitPullRequest,
  FileSpreadsheet,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { analyticsApi } from '@/lib/api/analytics';
import {
  UserGrowthItem,
  AppointmentFunnelItem,
  RevenueItem,
  AnalyticsRange,
  ExportType,
} from '@/types/analytics';
import { formatCurrency } from '@/lib/utils';

export default function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>('30d');

  // Chart Data States
  const [userGrowth, setUserGrowth] = useState<UserGrowthItem[]>([]);
  const [growthLoading, setGrowthLoading] = useState(true);
  const [growthError, setGrowthError] = useState(false);

  const [funnel, setFunnel] = useState<AppointmentFunnelItem[]>([]);
  const [funnelLoading, setFunnelLoading] = useState(true);
  const [funnelError, setFunnelError] = useState(false);

  const [revenue, setRevenue] = useState<RevenueItem[]>([]);
  const [revenueLoading, setRevenueLoading] = useState(true);
  const [revenueError, setRevenueError] = useState(false);

  // CSV Export Loading state map
  const [exportingType, setExportingType] = useState<ExportType | null>(null);

  // 1. Fetch User Growth
  const fetchGrowth = useCallback(async () => {
    setGrowthLoading(true);
    setGrowthError(false);
    try {
      const data = await analyticsApi.getUserGrowth(range);
      setUserGrowth(data);
    } catch (err) {
      console.error('Failed to fetch user growth analytics:', err);
      setGrowthError(true);
    } finally {
      setGrowthLoading(false);
    }
  }, [range]);

  // 2. Fetch Appointment Funnel
  const fetchFunnel = useCallback(async () => {
    setFunnelLoading(true);
    setFunnelError(false);
    try {
      const data = await analyticsApi.getAppointmentFunnel(range);
      setFunnel(data);
    } catch (err) {
      console.error('Failed to fetch appointment funnel analytics:', err);
      setFunnelError(true);
    } finally {
      setFunnelLoading(false);
    }
  }, [range]);

  // 3. Fetch Revenue Breakdown
  const fetchRevenue = useCallback(async () => {
    setRevenueLoading(true);
    setRevenueError(false);
    try {
      const data = await analyticsApi.getRevenueAnalytics(range);
      setRevenue(data);
    } catch (err) {
      console.error('Failed to fetch revenue analytics:', err);
      setRevenueError(true);
    } finally {
      setRevenueLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchGrowth();
    fetchFunnel();
    fetchRevenue();
  }, [range, fetchGrowth, fetchFunnel, fetchRevenue]);

  // Handle CSV Download
  const handleDownloadCSV = async (type: ExportType) => {
    setExportingType(type);
    try {
      await analyticsApi.exportCSV(type, range);
    } catch (err) {
      console.error(`Export ${type} CSV failed:`, err);
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <PageHeader
        title="Platform Analytics & Data Export"
        subtitle="Analyze user growth trends, booking funnel stages, revenue breakdown by module, and export CSV reports."
        action={
          <div className="flex items-center gap-1.5 bg-slate-100/80 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200/85 dark:border-white/[0.08]">
            <Button
              variant={range === '7d' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setRange('7d')}
              className="h-8 text-xs font-semibold px-3"
            >
              7 Days
            </Button>
            <Button
              variant={range === '30d' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setRange('30d')}
              className="h-8 text-xs font-semibold px-3"
            >
              30 Days
            </Button>
            <Button
              variant={range === '90d' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setRange('90d')}
              className="h-8 text-xs font-semibold px-3"
            >
              90 Days
            </Button>
          </div>
        }
      />

      {/* Grid Row 1: User Growth & Appointment Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                User Signup Growth
              </CardTitle>
              <CardDescription className="text-xs">
                Daily new patient & provider registrations over last {range}
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[10px] uppercase font-mono">
              {range}
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            {growthLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : growthError ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
                <AlertCircle className="h-6 w-6 text-rose-500 mb-2" />
                <span>Failed to load user growth data</span>
              </div>
            ) : userGrowth.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
                No signup registrations recorded in this range.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0D5C53" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0D5C53" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.22)" />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={10} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.96)',
                        borderColor: 'rgba(13, 92, 83, 0.18)',
                        borderRadius: '12px',
                        color: '#0F172A',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="signups"
                      name="New Signups"
                      stroke="#0D5C53"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorSignups)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Appointment Funnel Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-emerald-500" />
                Appointment Booking Funnel
              </CardTitle>
              <CardDescription className="text-xs">
                Status breakdown across appointment lifecycle stages
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[10px] uppercase font-mono">
              {range}
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            {funnelLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : funnelError ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
                <AlertCircle className="h-6 w-6 text-rose-500 mb-2" />
                <span>Failed to load appointment funnel data</span>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnel} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.22)" />
                    <XAxis dataKey="stage" stroke="#64748B" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={10} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.96)',
                        borderColor: 'rgba(13, 92, 83, 0.18)',
                        borderRadius: '12px',
                        color: '#0F172A',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Appointments" fill="#1A7A6F" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Grid Row 2: Revenue Breakdown by Module Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-emerald-500" />
              Revenue Breakdown by Module
            </CardTitle>
            <CardDescription className="text-xs">
              Honest revenue contribution from Consultations, Lab Tests, and Referral credits
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] uppercase font-mono">
            {range}
          </Badge>
        </CardHeader>
        <CardContent className="pt-4">
          {revenueLoading ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : revenueError ? (
            <div className="h-72 flex flex-col items-center justify-center text-slate-400 text-xs">
              <AlertCircle className="h-6 w-6 text-rose-500 mb-2" />
              <span>Failed to load revenue breakdown data</span>
            </div>
          ) : revenue.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-slate-400 text-xs">
              No paid transactions recorded in this range.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.22)" />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.96)',
                      borderColor: 'rgba(13, 92, 83, 0.18)',
                      borderRadius: '12px',
                      color: '#0F172A',
                      fontSize: '12px',
                    }}
                    formatter={(value: any) => formatCurrency(Number(value) || 0)}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="consultations" name="Consultations Fee (₹)" fill="#0D5C53" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="labs" name="Lab Tests Revenue (₹)" fill="#0F77FF" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="referrals" name="Referral Credits (₹)" fill="#F59E0B" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Grid Row 3: Data Export CSV Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
            Data Export Center (CSV)
          </CardTitle>
          <CardDescription className="text-xs">
            Download raw CSV spreadsheets for offline reporting and auditing ({range} filter applied)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Users CSV */}
            <div className="p-4 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-[rgba(13,92,83,0.4)] space-y-3 transition-colors">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <Users className="h-4 w-4 text-[#0F77FF]" /> Users & Accounts
              </div>
              <p className="text-[11px] text-slate-500 dark:text-white/40">
                User profile details, roles, emails, phones, and signup timestamps.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadCSV('users')}
                disabled={exportingType === 'users'}
                className="w-full h-8 text-xs font-medium"
              >
                {exportingType === 'users' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                ) : (
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                )}
                Export Users CSV
              </Button>
            </div>

            {/* Appointments CSV */}
            <div className="p-4 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-[rgba(13,92,83,0.4)] space-y-3 transition-colors">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <CalendarCheck className="h-4 w-4 text-[#1A7A6F]" /> Appointments Log
              </div>
              <p className="text-[11px] text-slate-500 dark:text-white/40">
                Consultation bookings, patient names, fees, payment, and status.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadCSV('appointments')}
                disabled={exportingType === 'appointments'}
                className="w-full h-8 text-xs font-medium"
              >
                {exportingType === 'appointments' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                ) : (
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                )}
                Export Appointments CSV
              </Button>
            </div>

            {/* Revenue CSV */}
            <div className="p-4 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-[rgba(13,92,83,0.4)] space-y-3 transition-colors">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <DollarSign className="h-4 w-4 text-[#10B981]" /> Revenue & Payments
              </div>
              <p className="text-[11px] text-slate-500 dark:text-white/40">
                Transaction audit, fees collected, and payment settlements.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadCSV('revenue')}
                disabled={exportingType === 'revenue'}
                className="w-full h-8 text-xs font-medium"
              >
                {exportingType === 'revenue' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                ) : (
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                )}
                Export Revenue CSV
              </Button>
            </div>

            {/* Referrals CSV */}
            <div className="p-4 rounded-xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-[rgba(13,92,83,0.4)] space-y-3 transition-colors">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <GitPullRequest className="h-4 w-4 text-[#F59E0B]" /> Doctor Referrals
              </div>
              <p className="text-[11px] text-slate-500 dark:text-white/40">
                Referral records, referrer doctor info, patient visits, and credits.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadCSV('referrals')}
                disabled={exportingType === 'referrals'}
                className="w-full h-8 text-xs font-medium"
              >
                {exportingType === 'referrals' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                ) : (
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                )}
                Export Referrals CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

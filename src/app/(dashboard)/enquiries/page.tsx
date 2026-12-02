'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  MessageSquareHeart,
  Phone,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  FlaskConical,
  Ambulance,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Trash2,
  Eye,
  Check,
  X,
  FileText,
  Calendar,
  Sparkles,
  User,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { enquiriesApi } from '@/lib/api/enquiries';
import { PatientEnquiry, EnquiryCounts, EnquiryStatus, EnquiryCategory } from '@/types/enquiry';
import { formatDate } from '@/lib/utils';

export default function PatientEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<PatientEnquiry[]>([]);
  const [counts, setCounts] = useState<EnquiryCounts>({
    total: 0,
    pending: 0,
    in_progress: 0,
    contacted: 0,
    resolved: 0,
    emergencyActive: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal State
  const [selectedEnquiry, setSelectedEnquiry] = useState<PatientEnquiry | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Fetch enquiries
  const fetchEnquiries = useCallback(async (isBackground = false) => {
    if (!isBackground) setRefreshing(true);
    try {
      const res = await enquiriesApi.getEnquiries({
        page: currentPage,
        limit: 15,
        search,
        status: statusFilter,
        category: categoryFilter,
      });

      if (res && res.data) {
        setEnquiries(res.data);
        if (res.counts) setCounts(res.counts);
        if (res.pagination) setTotalPages(res.pagination.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch patient enquiries:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, search, statusFilter, categoryFilter]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchEnquiries(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchEnquiries]);

  // Handle Quick Status Change
  const handleStatusChange = async (enquiry: PatientEnquiry, newStatus: EnquiryStatus) => {
    setActionLoadingId(enquiry._id);
    try {
      const updated = await enquiriesApi.updateStatus(enquiry._id, { status: newStatus });
      setEnquiries((prev) =>
        prev.map((item) => (item._id === enquiry._id ? { ...item, status: updated.status } : item))
      );
      if (selectedEnquiry?._id === enquiry._id) {
        setSelectedEnquiry((prev) => (prev ? { ...prev, status: updated.status } : null));
      }
      fetchEnquiries(true);
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Handle Save Notes
  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    try {
      const updated = await enquiriesApi.updateStatus(selectedEnquiry._id, {
        notes: notesDraft,
      });
      setSelectedEnquiry((prev) => (prev ? { ...prev, notes: updated.notes } : null));
      setEnquiries((prev) =>
        prev.map((item) => (item._id === selectedEnquiry._id ? { ...item, notes: updated.notes } : item))
      );
    } catch (err) {
      console.error('Failed to save notes:', err);
    } finally {
      setSavingNotes(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this enquiry record?')) return;
    setActionLoadingId(id);
    try {
      await enquiriesApi.deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((item) => item._id !== id));
      if (selectedEnquiry?._id === id) {
        setDetailModalOpen(false);
        setSelectedEnquiry(null);
      }
      fetchEnquiries(true);
    } catch (err) {
      console.error('Failed to delete enquiry:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Open Detail Modal
  const openDetail = (enquiry: PatientEnquiry) => {
    setSelectedEnquiry(enquiry);
    setNotesDraft(enquiry.notes || '');
    setDetailModalOpen(true);
  };

  const getCategoryBadge = (category: EnquiryCategory) => {
    switch (category) {
      case 'emergency':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-800">
            <Ambulance className="w-3.5 h-3.5 text-red-600 animate-pulse" />
            <span>Emergency SOS</span>
          </span>
        );
      case 'lab':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
            <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
            <span>Lab Diagnostics</span>
          </span>
        );
      case 'doctor':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
            <span>Doctor Specialist</span>
          </span>
        );
    }
  };

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            Pending Action
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-300">
            <Clock className="w-3 h-3 text-blue-600" />
            In Progress
          </span>
        );
      case 'contacted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-300">
            <Phone className="w-3 h-3 text-purple-600" />
            Contacted
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Resolved
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  const getCleanPhone = (phone: string) => phone.replace(/\D/g, '');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Patient Enquiries"
        description="Real-time patient assistance leads from the KnockMedic website. Prioritize callbacks, ambulance dispatches, and doctor appointments."
        action={
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>Live Auto-Sync</span>
            </label>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchEnquiries()}
              disabled={refreshing}
              className="flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total */}
        <div className="p-4 rounded-[14px] bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-white/[0.15] transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">
              Total Enquiries
            </p>
            <h3 className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {counts.total}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">Across web touchpoints</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 flex items-center justify-center text-[#0F77FF]">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Pending Action */}
        <div className="p-4 rounded-[14px] bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-white/[0.15] transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">
              Pending Callback
            </p>
            <h3 className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {counts.pending}
            </h3>
            <p className="text-[11px] text-amber-400 mt-0.5">Needs immediate response</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center text-[#F59E0B]">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* Card 3: Emergency Ambulances */}
        <div className="p-4 rounded-[14px] bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-white/[0.15] transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">
              Urgent Emergencies
            </p>
            <h3 className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {counts.emergencyActive}
            </h3>
            <p className="text-[11px] text-[#FF5A36] mt-0.5">SOS ambulance requests</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 flex items-center justify-center text-[#FF5A36]">
            <Ambulance className="w-5 h-5 animate-bounce" />
          </div>
        </div>

        {/* Card 4: Resolved */}
        <div className="p-4 rounded-[14px] bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] hover:border-white/[0.15] transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">
              Resolved &amp; Booked
            </p>
            <h3 className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {counts.resolved + counts.contacted}
            </h3>
            <p className="text-[11px] text-emerald-400 mt-0.5">Contacted or finalized</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center text-[#10B981]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500 dark:text-white/40 absolute left-3 top-3" />
              <Input
                placeholder="Search phone, ID or message..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 text-xs"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-white/50 mr-1">Category:</span>
              {[
                { id: 'all', label: 'All' },
                { id: 'doctor', label: 'Doctor' },
                { id: 'lab', label: 'Lab Test' },
                { id: 'emergency', label: 'Emergency' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setCategoryFilter(c.id);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    categoryFilter === c.id
                      ? 'bg-[#0D5C53] text-white shadow-xs border border-[#0D5C53]'
                      : 'bg-slate-50/85 dark:bg-white/[0.04] text-slate-500 dark:text-white/50 border border-slate-200/85 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-slate-900 dark:text-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-2 border-t border-slate-200/70 dark:border-white/[0.06] pt-3 overflow-x-auto">
            <span className="text-xs font-semibold text-slate-500 dark:text-white/50 mr-1">Status:</span>
            {[
              { id: 'all', label: 'All Statuses' },
              { id: 'pending', label: 'Pending' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'contacted', label: 'Contacted' },
              { id: 'resolved', label: 'Resolved' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setStatusFilter(s.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                  statusFilter === s.id
                    ? 'bg-[#0D5C53] text-white shadow-xs'
                    : 'bg-slate-50/85 dark:bg-white/[0.04] text-slate-500 dark:text-white/50 border border-slate-200/85 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-slate-900 dark:text-white'
                }`}
              >
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Enquiries List */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="py-3.5 px-5 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
              Patient Messages ({enquiries.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Showing incoming patient consultation &amp; diagnostic requests
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 items-center">
                  <Skeleton className="h-10 w-28 rounded-xl" />
                  <Skeleton className="h-10 flex-1 rounded-xl" />
                  <Skeleton className="h-10 w-32 rounded-xl" />
                </div>
              ))}
            </div>
          ) : enquiries.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon={MessageSquareHeart}
                title="No patient enquiries found"
                description="When visitors submit the healthcare enquiry modal on the KnockMedic website, their queries appear here instantly."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {enquiries.map((enquiry) => {
                const cleanPhone = getCleanPhone(enquiry.phone);
                const isEmergency = enquiry.category === 'emergency';

                return (
                  <div
                    key={enquiry._id}
                    className={`p-4 sm:p-5 transition hover:bg-slate-50/85 dark:bg-white/[0.04] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${
                      isEmergency && enquiry.status === 'pending'
                        ? 'bg-rose-50/80 dark:bg-rose-500/10 border-l-4 border-l-[#FF5A36]'
                        : ''
                    }`}
                  >
                    {/* Left Details */}
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Reference Badge */}
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-white px-2 py-0.5 rounded bg-slate-50/90 dark:bg-white/[0.05] border border-slate-200/85 dark:border-white/[0.08]">
                          {enquiry.referenceId}
                        </span>

                        {/* Category Badge */}
                        {getCategoryBadge(enquiry.category)}

                        {/* Status Badge */}
                        {getStatusBadge(enquiry.status)}

                        {/* Time */}
                        <span className="text-[11px] text-slate-500 dark:text-white/40 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(enquiry.createdAt)}
                        </span>
                      </div>

                      {/* Patient Message */}
                      <p className="text-xs sm:text-sm text-slate-900 dark:text-white font-medium leading-relaxed">
                        &ldquo;{enquiry.enquiry}&rdquo;
                      </p>

                      {/* Staff Notes Preview if present */}
                      {enquiry.notes && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-white/60 bg-slate-50/75 dark:bg-white/[0.03] px-2.5 py-1 rounded-lg border border-slate-200/85 dark:border-white/[0.08]">
                          <FileText className="w-3 h-3 text-slate-500 dark:text-white/40" />
                          <span className="font-semibold text-slate-700 dark:text-white/80">Note:</span>
                          <span className="truncate max-w-md">{enquiry.notes}</span>
                        </div>
                      )}
                    </div>

                    {/* Right Patient Phone Actions & Status Changer */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2.5 shrink-0 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200/70 dark:border-white/[0.06]">
                      {/* Phone & Instant Call / WhatsApp Buttons */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-bold text-slate-900 dark:text-white px-2 py-1 bg-slate-50/90 dark:bg-white/[0.05] border border-slate-200/85 dark:border-white/[0.08] rounded-lg">
                          {enquiry.phone}
                        </span>

                        {/* Direct Call Button */}
                        <a
                          href={`tel:${cleanPhone}`}
                          title="Call patient"
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-[rgba(13,92,83,0.25)] hover:bg-[rgba(13,92,83,0.35)] text-emerald-400 border border-[rgba(13,92,83,0.4)] transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>

                        {/* Direct WhatsApp Button */}
                        <a
                          href={`https://wa.me/${cleanPhone}?text=Hello%20from%20KnockMedic%20Care%20Team.%20We%20received%20your%20request%20regarding%20${encodeURIComponent(
                            enquiry.enquiry
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open WhatsApp chat"
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-[rgba(16,185,129,0.25)] text-emerald-400 border border-[rgba(16,185,129,0.3)] transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      {/* Status Dropdown & Details Button */}
                      <div className="flex items-center gap-2">
                        <select
                          value={enquiry.status}
                          disabled={actionLoadingId === enquiry._id}
                          onChange={(e) => handleStatusChange(enquiry, e.target.value as EnquiryStatus)}
                          className="text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-2.5 py-1 focus:outline-none focus:border-[#0D5C53]"
                        >
                          <option value="pending" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Pending</option>
                          <option value="in_progress" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">In Progress</option>
                          <option value="contacted" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Contacted</option>
                          <option value="resolved" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Resolved</option>
                        </select>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDetail(enquiry)}
                          className="h-7 text-xs px-2.5"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          Details
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(enquiry._id)}
                          disabled={actionLoadingId === enquiry._id}
                          className="h-7 text-xs px-2 text-slate-500 dark:text-white/40 hover:text-[#FF5A36]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* DETAIL & STAFF NOTES MODAL */}
      {detailModalOpen && selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#0E1518] rounded-2xl shadow-2xl border border-slate-200 dark:border-white/[0.12] overflow-hidden text-slate-900 dark:text-white">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200/85 dark:border-white/[0.08] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-slate-50/90 dark:bg-white/[0.05] border border-slate-200/85 dark:border-white/[0.08] px-2 py-0.5 rounded text-slate-900 dark:text-white">
                    {selectedEnquiry.referenceId}
                  </span>
                  {getCategoryBadge(selectedEnquiry.category)}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  Enquiry Details &amp; Coordinator Actions
                </h3>
              </div>
              <button
                onClick={() => setDetailModalOpen(false)}
                className="p-1 rounded-full text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100/90 dark:bg-white/[0.06] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Patient Message */}
              <div className="bg-slate-50/75 dark:bg-white/[0.03] p-4 rounded-xl border border-slate-200/85 dark:border-white/[0.08] space-y-1.5">
                <p className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-wide">
                  Patient Requirement
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                  &ldquo;{selectedEnquiry.enquiry}&rdquo;
                </p>
                <p className="text-[11px] text-slate-500 dark:text-white/40 pt-1">
                  Received on {formatDate(selectedEnquiry.createdAt)}
                </p>
              </div>

              {/* Direct Reach Out Bar */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50/80 dark:bg-[rgba(13,92,83,0.2)] border border-[rgba(13,92,83,0.3)]">
                <div>
                  <p className="text-[11px] font-semibold text-emerald-300">
                    Patient Contact Number
                  </p>
                  <p className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                    {selectedEnquiry.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${getCleanPhone(selectedEnquiry.phone)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D5C53] hover:bg-[#1A7A6F] text-white font-bold text-xs shadow-xs transition"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <a
                    href={`https://wa.me/${getCleanPhone(
                      selectedEnquiry.phone
                    )}?text=Hello%20from%20KnockMedic%20Care%20Team.%20Regarding%20your%20request%3A%20${encodeURIComponent(
                      selectedEnquiry.enquiry
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100/80 dark:bg-emerald-500/20 hover:bg-[rgba(16,185,129,0.3)] text-emerald-400 border border-[rgba(16,185,129,0.4)] font-bold text-xs shadow-xs transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-white/60 uppercase tracking-wide mb-1.5">
                  Update Follow-up Status
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['pending', 'in_progress', 'contacted', 'resolved'] as EnquiryStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(selectedEnquiry, st)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold capitalize transition border ${
                          selectedEnquiry.status === st
                            ? 'bg-[#0D5C53] text-white border-[#0D5C53]'
                            : 'bg-slate-50/85 dark:bg-white/[0.04] text-slate-500 dark:text-white/50 border-slate-200/85 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-slate-900 dark:text-white'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Internal Staff Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-white/60 uppercase tracking-wide mb-1.5">
                  Internal Staff Notes &amp; Action Log
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="e.g. Called patient, suggested Dr. Ananya Sharma. Appointment scheduled for today 5:00 PM."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30 focus:outline-none focus:border-[#0D5C53]"
                />
                <div className="mt-2 flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white"
                  >
                    {savingNotes ? 'Saving...' : 'Save Notes'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

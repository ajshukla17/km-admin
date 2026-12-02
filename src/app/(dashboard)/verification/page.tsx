'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import {
  UserCheck, FileText, CheckCircle2, XCircle, Search,
  Building2, Phone, Mail, MapPin, Bed, ExternalLink, AlertTriangle,
  Loader2, RefreshCw, GitPullRequest, ArrowRight, ShieldCheck, Sparkles, X, Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api/client';

export interface DocumentItemMeta {
  type: string;
  url: string;
  uploadedAt: string;
  expiryDate?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string | null;
}

export interface PendingChangesObject {
  registrationNumber?: string | null;
  documents?: {
    registrationCertificate?: string | null;
    pan?: string | null;
    gst?: string | null;
    clinicalEstablishmentLicense?: string | null;
  } | null;
  submittedAt?: string;
  status?: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string | null;
}

export interface OpsHospitalItem {
  _id: string;
  name: string;
  type: string;
  contactPerson: string;
  phone: string;
  email: string;
  website?: string;
  description?: string;
  status: 'draft' | 'pending_review' | 'changes_requested' | 'rejected' | 'active' | 'suspended';
  profileSubmitted: boolean;
  isVerified?: boolean;
  isActive?: boolean;
  rejectionReason?: string | null;
  registrationNumber?: string;
  bedCount?: number;
  icuBeds?: number;
  ambulanceCount?: number;
  emergencyAvailable?: boolean;
  ambulanceAvailable?: boolean;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  location?: {
    type: string;
    coordinates: [number, number];
  };
  documents?: {
    registrationCertificate?: string;
    pan?: string;
    gst?: string;
    clinicalEstablishmentLicense?: string;
  };
  documentsMeta?: DocumentItemMeta[];
  pendingChanges?: PendingChangesObject | null;
  specialties?: string[];
  facilities?: string[];
  verifiedBy?: {
    _id: string;
    name?: string;
    email?: string;
  } | null;
  verifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function VerificationPage() {
  const [activeTab, setActiveTab] = useState<'onboardings' | 'changes'>('onboardings');
  const [newSubmissions, setNewSubmissions] = useState<OpsHospitalItem[]>([]);
  const [pendingFieldChanges, setPendingFieldChanges] = useState<OpsHospitalItem[]>([]);
  const [counts, setCounts] = useState({ newSubmissions: 0, pendingFieldChanges: 0, total: 0 });

  const [statusSubFilter, setStatusSubFilter] = useState<'all' | 'pending_review' | 'changes_requested'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Reason Modal State (Reject / Request Changes)
  const [activeReasonModal, setActiveReasonModal] = useState<{
    id: string;
    type: 'reject_onboarding' | 'request_changes' | 'reject_changes';
    hospitalName: string;
  } | null>(null);
  const [reasonText, setReasonText] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  // Document Preview Viewer Modal State
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string } | null>(null);

  // Load Pending Queue (Grouped into New Submissions and Pending Field Changes)
  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{
        newSubmissions: OpsHospitalItem[];
        pendingFieldChanges: OpsHospitalItem[];
        counts: { newSubmissions: number; pendingFieldChanges: number; total: number };
      }>('/ops/hospitals/pending');

      if (res.data) {
        setNewSubmissions(res.data.newSubmissions || []);
        setPendingFieldChanges(res.data.pendingFieldChanges || []);
        setCounts(res.data.counts || { newSubmissions: 0, pendingFieldChanges: 0, total: 0 });
      }
    } catch (err: any) {
      console.error('Failed to load ops hospitals queue:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  // 1. Approve Fresh Onboarding (pending_review -> active)
  const handleApproveOnboarding = async (id: string, name: string) => {
    if (!confirm(`Approve onboarding for '${name}' and grant live Active status?`)) return;
    setActionLoadingId(id);

    try {
      await apiClient.patch(`/ops/hospitals/${id}/approve`, { context: 'onboarding' });
      await loadQueue();
    } catch (err: any) {
      alert(`Approval failed: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // 2. Approve Pending Field Changes (Merge pendingChanges -> live documents)
  const handleApproveChanges = async (id: string, name: string) => {
    if (!confirm(`Approve and merge updated registration/documents for '${name}' into live active profile?`)) return;
    setActionLoadingId(id);

    try {
      await apiClient.patch(`/ops/hospitals/${id}/approve`, { context: 'pending_changes' });
      await loadQueue();
    } catch (err: any) {
      alert(`Merge failed: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // 3. Modal Form Submit (Reject Onboarding, Request Changes, Reject Pending Changes)
  const handleModalSubmit = async () => {
    if (!activeReasonModal) return;
    if (!reasonText.trim()) {
      setModalError('Please state the specific operational reason for this decision.');
      return;
    }

    const { id, type } = activeReasonModal;
    setActionLoadingId(id);
    setModalError(null);

    try {
      if (type === 'reject_onboarding') {
        await apiClient.patch(`/ops/hospitals/${id}/reject`, { reason: reasonText.trim(), context: 'onboarding' });
      } else if (type === 'request_changes') {
        await apiClient.patch(`/ops/hospitals/${id}/request-changes`, { reason: reasonText.trim() });
      } else if (type === 'reject_changes') {
        await apiClient.patch(`/ops/hospitals/${id}/reject`, { reason: reasonText.trim(), context: 'pending_changes' });
      }

      setActiveReasonModal(null);
      setReasonText('');
      await loadQueue();
    } catch (err: any) {
      setModalError(err.message || 'Action failed');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Search filter helper
  const matchesSearch = (h: OpsHospitalItem) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (h.name && h.name.toLowerCase().includes(term)) ||
      (h.contactPerson && h.contactPerson.toLowerCase().includes(term)) ||
      (h.phone && h.phone.includes(term)) ||
      (h.email && h.email.toLowerCase().includes(term)) ||
      (h.address?.city && h.address.city.toLowerCase().includes(term)) ||
      (h.registrationNumber && h.registrationNumber.toLowerCase().includes(term))
    );
  };

  const filteredOnboardings = newSubmissions
    .filter((h) => (statusSubFilter === 'all' ? true : h.status === statusSubFilter))
    .filter(matchesSearch);

  const filteredChanges = pendingFieldChanges.filter(matchesSearch);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_review':
        return <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">Pending Review</Badge>;
      case 'changes_requested':
        return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">Changes Requested</Badge>;
      case 'active':
        return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">Active (Live)</Badge>;
      case 'rejected':
        return <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      <PageHeader
        title="Ops Review Queue & Compliance Portal"
        subtitle="Review fresh hospital onboarding submissions and approve/reject incremental sensitive profile changes."
      />

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setActiveTab('onboardings')}
          className={`p-4 rounded-[14px] border transition-all cursor-pointer ${
            activeTab === 'onboardings'
              ? 'bg-slate-50/90 dark:bg-white/[0.05] border-[rgba(13,92,83,0.4)] shadow-xs'
              : 'bg-slate-50/75 dark:bg-white/[0.03] border-slate-200/85 dark:border-white/[0.08] hover:border-white/[0.15]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">New Onboarding Submissions</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-[#F59E0B] flex items-center justify-center">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">{counts.newSubmissions}</p>
          <p className="text-[11px] text-slate-500 dark:text-white/40 mt-1">Facilities awaiting initial KYC & licensing review</p>
        </div>

        <div
          onClick={() => setActiveTab('changes')}
          className={`p-4 rounded-[14px] border transition-all cursor-pointer ${
            activeTab === 'changes'
              ? 'bg-slate-50/90 dark:bg-white/[0.05] border-[rgba(13,92,83,0.4)] shadow-xs'
              : 'bg-slate-50/75 dark:bg-white/[0.03] border-slate-200/85 dark:border-white/[0.08] hover:border-white/[0.15]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">Pending Field Change Requests</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 text-[#0F77FF] flex items-center justify-center">
              <GitPullRequest className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">{counts.pendingFieldChanges}</p>
          <p className="text-[11px] text-slate-500 dark:text-white/40 mt-1">Active facilities with modified legal documents or reg numbers</p>
        </div>

        <div className="p-4 rounded-[14px] border bg-slate-50/75 dark:bg-white/[0.03] border-slate-200/85 dark:border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-white/50 uppercase tracking-wider">Total Actionable Tasks</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-[#10B981] flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">{counts.total}</p>
          <p className="text-[11px] text-slate-500 dark:text-white/40 mt-1">Requires Operations verification sign-off</p>
        </div>
      </div>

      {/* Main Mode Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-slate-50/85 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200/85 dark:border-white/[0.08] text-xs">
          <button
            onClick={() => setActiveTab('onboardings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'onboardings'
                ? 'bg-[#0D5C53] text-white shadow-xs border border-[#0D5C53]'
                : 'text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>New Submissions ({counts.newSubmissions})</span>
          </button>

          <button
            onClick={() => setActiveTab('changes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'changes'
                ? 'bg-[#0D5C53] text-white shadow-xs border border-[#0D5C53]'
                : 'text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white'
            }`}
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            <span>Pending Field Changes ({counts.pendingFieldChanges})</span>
          </button>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 dark:text-white/40" />
            <Input
              type="text"
              placeholder="Search hospital name, city, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs w-64"
            />
          </div>

          <Button type="button" size="sm" variant="outline" onClick={loadQueue} className="h-9">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* TAB 1: NEW ONBOARDING SUBMISSIONS                                         */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'onboardings' && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-amber-500" />
                  New Onboarding Applications ({filteredOnboardings.length})
                </CardTitle>
                <CardDescription className="text-xs">
                  Review complete hospital profiles, check legal establishment licenses, verify bed/ICU capacity, and approve for live operations.
                </CardDescription>
              </div>

              {/* Sub-Filter (Pending Review vs Changes Requested) */}
              <div className="flex items-center gap-1 bg-slate-50/85 dark:bg-white/[0.04] p-0.5 rounded-lg border border-slate-200/85 dark:border-white/[0.08] text-[11px]">
                {(['all', 'pending_review', 'changes_requested'] as const).map((filterKey) => (
                  <button
                    key={filterKey}
                    onClick={() => setStatusSubFilter(filterKey)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition ${
                      statusSubFilter === filterKey
                        ? 'bg-white dark:bg-white/[0.1] border border-slate-200/80 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white'
                    }`}
                  >
                    {filterKey === 'all' ? 'All' : filterKey === 'pending_review' ? 'Pending Review' : 'Changes Requested'}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {loading ? (
              <div className="py-12 text-center space-y-3">
                <Loader2 className="h-8 w-8 text-amber-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-500 dark:text-white/40 font-medium">Fetching hospital onboarding queue from backend...</p>
              </div>
            ) : filteredOnboardings.length === 0 ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-slate-200/85 dark:border-white/[0.08] rounded-xl bg-slate-50/60 dark:bg-white/[0.02]">
                <Building2 className="h-10 w-10 text-slate-500 dark:text-white/40 mx-auto" />
                <p className="text-sm font-bold text-slate-900 dark:text-white">No onboarding applications pending review</p>
                <p className="text-xs text-slate-500 dark:text-white/40">All submitted hospital onboarding applications have been verified or resolved.</p>
              </div>
            ) : (
              filteredOnboardings.map((h) => (
                <div
                  key={h._id}
                  className="p-5 rounded-xl border border-slate-200/85 dark:border-white/[0.08] bg-slate-50/75 dark:bg-white/[0.03] space-y-4 hover:border-white/[0.15] transition"
                >
                  {/* Top Bar: Title, Status, and Action Buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">{h.name}</h3>
                        {getStatusBadge(h.status)}
                        <Badge variant="outline" className="text-[10px]">{h.type}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-white/50 flex items-center gap-3">
                        <span>Reg No: <strong className="text-slate-700 dark:text-white/80 font-mono">{h.registrationNumber || 'N/A'}</strong></span>
                        <span>•</span>
                        <span>Submitted: {new Date(h.updatedAt).toLocaleDateString()}</span>
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveOnboarding(h._id, h.name)}
                        disabled={actionLoadingId === h._id}
                        className="h-8 text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve & Activate
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setActiveReasonModal({ id: h._id, type: 'request_changes', hospitalName: h.name });
                          setReasonText('');
                          setModalError(null);
                        }}
                        disabled={actionLoadingId === h._id}
                        className="h-8 text-xs text-amber-400 border-amber-500/30 hover:bg-amber-500/10"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Request Changes
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setActiveReasonModal({ id: h._id, type: 'reject_onboarding', hospitalName: h.name });
                          setReasonText('');
                          setModalError(null);
                        }}
                        disabled={actionLoadingId === h._id}
                        className="h-8 text-xs"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                      </Button>
                    </div>
                  </div>

                  {/* Profile Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50/60 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-1">
                      <p className="text-slate-500 dark:text-white/50 font-medium flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                        Contact Person & Comms
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-white">{h.contactPerson}</p>
                      <p className="text-slate-500 dark:text-white/50 font-mono flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {h.phone}
                      </p>
                      {h.email && (
                        <p className="text-slate-500 dark:text-white/50 font-mono flex items-center gap-1 truncate">
                          <Mail className="h-3 w-3" /> {h.email}
                        </p>
                      )}
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50/60 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-1">
                      <p className="text-slate-500 dark:text-white/50 font-medium flex items-center gap-1">
                        <Bed className="h-3.5 w-3.5 text-emerald-400" />
                        Capacity & Emergency Fleet
                      </p>
                      <p className="text-slate-700 dark:text-white/70">
                        Beds: <strong className="text-slate-900 dark:text-white">{h.bedCount || 0}</strong> | ICU Beds: <strong className="text-slate-900 dark:text-white">{h.icuBeds || 0}</strong>
                      </p>
                      <p className="text-slate-700 dark:text-white/70">
                        Ambulances: <strong className="text-slate-900 dark:text-white">{h.ambulanceCount || 0}</strong>
                      </p>
                      <div className="flex gap-2 pt-0.5">
                        {h.emergencyAvailable && <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">24/7 Trauma Unit</span>}
                        {h.ambulanceAvailable && <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-[#0F77FF] font-bold text-[10px]">Ambulance Dispatched</span>}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50/60 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-1">
                      <p className="text-slate-500 dark:text-white/50 font-medium flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                        Address & Location
                      </p>
                      <p className="text-slate-700 dark:text-white/70 line-clamp-2">
                        {[h.address?.line1, h.address?.city, h.address?.state, h.address?.pincode].filter(Boolean).join(', ') || 'No address details'}
                      </p>
                      {h.location?.coordinates && (
                        <p className="text-[11px] font-mono text-emerald-400 pt-1">
                          Geo: [{h.location.coordinates[0]?.toFixed(4)}, {h.location.coordinates[1]?.toFixed(4)}]
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Attached Legal Documents */}
                  <div className="p-3.5 rounded-lg bg-slate-50/60 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-700 dark:text-white/80 flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-emerald-400" />
                        Attached Legal Certificates & Licensing:
                      </p>
                      <span className="text-[11px] text-slate-500 dark:text-white/40 font-mono">Click document to inspect</span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {[
                        { label: 'Registration Cert', val: h.documents?.registrationCertificate },
                        { label: 'PAN Card', val: h.documents?.pan },
                        { label: 'GST Cert', val: h.documents?.gst },
                        { label: 'Establishment License', val: h.documents?.clinicalEstablishmentLicense },
                      ].map((doc) =>
                        doc.val ? (
                          <Button
                            key={doc.label}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewDoc({ title: `${h.name} — ${doc.label}`, url: doc.val! })}
                            className="h-7 text-xs text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 gap-1.5"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            View {doc.label}
                          </Button>
                        ) : (
                          <span key={doc.label} className="px-2.5 py-1 rounded bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] text-slate-500 dark:text-white/40 text-xs">
                            {doc.label}: <em className="text-slate-400 dark:text-white/30">Not attached</em>
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {/* Rejection / Changes Requested Note if present */}
                  {h.rejectionReason && (
                    <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-xs text-[#FF5A36]">
                      <strong>Current Ops Note:</strong> {h.rejectionReason}
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* TAB 2: PENDING FIELD CHANGE REQUESTS (SENSITIVE EDITS ON ACTIVE HOSPITALS) */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'changes' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <GitPullRequest className="h-4 w-4 text-purple-500" />
              Pending Sensitive Field Change Requests ({filteredChanges.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Live active hospitals that updated their registration number or uploaded renewed compliance documents. Review delta changes and merge into live profile or reject edits.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {loading ? (
              <div className="py-12 text-center space-y-3">
                <Loader2 className="h-8 w-8 text-purple-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-400 font-medium">Fetching pending change requests...</p>
              </div>
            ) : filteredChanges.length === 0 ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <ShieldCheck className="h-10 w-10 text-emerald-500 mx-auto" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No pending sensitive change requests</p>
                <p className="text-xs text-slate-400">All live hospitals have up-to-date and approved compliance records.</p>
              </div>
            ) : (
              filteredChanges.map((h) => (
                <div
                  key={h._id}
                  className="p-5 rounded-xl border border-slate-200/85 dark:border-white/[0.08] bg-slate-50/75 dark:bg-white/[0.03] space-y-4 shadow-2xs hover:border-white/[0.15] transition"
                >
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">{h.name}</h3>
                        <Badge className="bg-sky-50 dark:bg-sky-500/15 text-[#0F77FF] border border-[rgba(15,119,255,0.3)]">Edits Pending Ops Sign-off</Badge>
                        <Badge variant="outline" className="text-[10px]">{h.type}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-white/50">
                        Live Facility Status: <strong className="text-emerald-400">ACTIVE</strong> • Requested at: {h.pendingChanges?.submittedAt ? new Date(h.pendingChanges.submittedAt).toLocaleString() : 'Recent'}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveChanges(h._id, h.name)}
                        disabled={actionLoadingId === h._id}
                        className="h-8 text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve & Merge Changes
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setActiveReasonModal({ id: h._id, type: 'reject_changes', hospitalName: h.name });
                          setReasonText('');
                          setModalError(null);
                        }}
                        disabled={actionLoadingId === h._id}
                        className="h-8 text-xs"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" /> Reject Changes
                      </Button>
                    </div>
                  </div>

                  {/* Delta Comparison Box */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Left: Current Live Values */}
                    <div className="p-3.5 rounded-lg bg-slate-50/60 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-2">
                      <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs border-b border-slate-200/70 dark:border-white/[0.06] pb-1.5">
                        <Building2 className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                        Current Live Values
                      </p>
                      <div className="space-y-1.5">
                        <p className="text-slate-500 dark:text-white/50">
                          Registration No:{' '}
                          <strong className="text-slate-900 dark:text-white font-mono">
                            {h.registrationNumber || 'None'}
                          </strong>
                        </p>
                        <div className="space-y-1 pt-1">
                          <p className="text-slate-700 dark:text-white/70 font-semibold">Active Legal Documents:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { label: 'Reg Cert', url: h.documents?.registrationCertificate },
                              { label: 'PAN', url: h.documents?.pan },
                              { label: 'GST', url: h.documents?.gst },
                              { label: 'License', url: h.documents?.clinicalEstablishmentLicense },
                            ].map((doc) =>
                              doc.url ? (
                                <button
                                  key={doc.label}
                                  type="button"
                                  onClick={() => setPreviewDoc({ title: `Live: ${h.name} — ${doc.label}`, url: doc.url! })}
                                  className="px-2 py-0.5 rounded bg-slate-50/85 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white text-[10px] font-medium transition"
                                >
                                  {doc.label} (Live)
                                </button>
                              ) : (
                                <span key={doc.label} className="text-[10px] text-slate-500 dark:text-white/40">
                                  {doc.label}: N/A
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Newly Submitted Pending Changes */}
                    <div className="p-3.5 rounded-lg bg-sky-50/70 dark:bg-sky-500/10 border border-[rgba(15,119,255,0.2)] space-y-2">
                      <p className="font-bold text-[#0F77FF] flex items-center gap-1.5 text-xs border-b border-[rgba(15,119,255,0.15)] pb-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#0F77FF]" />
                        Proposed Changes Awaiting Sign-off
                      </p>
                      <div className="space-y-1.5">
                        <p className="text-slate-700 dark:text-white/70">
                          Proposed Reg No:{' '}
                          <strong className="text-slate-900 dark:text-white font-mono">
                            {h.pendingChanges?.registrationNumber || h.registrationNumber || 'Unchanged'}
                          </strong>
                        </p>
                        <div className="space-y-1 pt-1">
                          <p className="text-slate-700 dark:text-white/80 font-semibold">Newly Uploaded Documents:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { label: 'New Reg Cert', url: h.pendingChanges?.documents?.registrationCertificate },
                              { label: 'New PAN', url: h.pendingChanges?.documents?.pan },
                              { label: 'New GST', url: h.pendingChanges?.documents?.gst },
                              { label: 'New License', url: h.pendingChanges?.documents?.clinicalEstablishmentLicense },
                            ].map((doc) =>
                              doc.url ? (
                                <button
                                  key={doc.label}
                                  type="button"
                                  onClick={() => setPreviewDoc({ title: `Pending: ${h.name} — ${doc.label}`, url: doc.url! })}
                                  className="px-2.5 py-1 rounded bg-[#0D5C53] text-white hover:bg-[#1A7A6F] text-[11px] font-bold transition flex items-center gap-1 shadow-xs"
                                >
                                  <Eye className="h-3 w-3" /> Inspect {doc.label}
                                </button>
                              ) : null
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* REASON MODAL (REJECT / REQUEST CHANGES)                                   */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {activeReasonModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl text-slate-900 dark:text-white animate-in fade-in-80 duration-150">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              {activeReasonModal.type === 'reject_onboarding' && (
                <>
                  <XCircle className="h-5 w-5 text-[#FF5A36]" /> Reject Onboarding: {activeReasonModal.hospitalName}
                </>
              )}
              {activeReasonModal.type === 'request_changes' && (
                <>
                  <AlertTriangle className="h-5 w-5 text-[#F59E0B]" /> Request Corrections: {activeReasonModal.hospitalName}
                </>
              )}
              {activeReasonModal.type === 'reject_changes' && (
                <>
                  <XCircle className="h-5 w-5 text-[#0F77FF]" /> Discard Pending Edits: {activeReasonModal.hospitalName}
                </>
              )}
            </h3>

            <p className="text-xs text-slate-500 dark:text-white/50">
              {activeReasonModal.type === 'reject_onboarding' &&
                'Please explain why this hospital onboarding submission is being rejected. This reason will be dispatched via real-time Ops notification to the hospital admin.'}
              {activeReasonModal.type === 'request_changes' &&
                'Specify the exact changes, clearer document scans, or missing certifications needed from the facility.'}
              {activeReasonModal.type === 'reject_changes' &&
                'Explain why the proposed changes are rejected. The pending edits will be discarded, leaving their existing live active profile intact.'}
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-white/70">Operational Reason / Feedback *</label>
              <textarea
                rows={3}
                placeholder="e.g. Clinical Establishment License is illegible; please upload clear PDF scan."
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30 focus:outline-none focus:border-[#0D5C53]"
              />
            </div>

            {modalError && <p className="text-xs text-[#FF5A36] font-semibold">{modalError}</p>}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveReasonModal(null);
                  setReasonText('');
                  setModalError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                variant={activeReasonModal.type === 'request_changes' ? 'default' : 'destructive'}
                onClick={handleModalSubmit}
                disabled={!reasonText.trim()}
              >
                Confirm & Dispatch Notification
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* DOCUMENT PREVIEW MODAL                                                    */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-4xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-white">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200/85 dark:border-white/[0.08] flex items-center justify-between bg-slate-50/90 dark:bg-[#070B0D]">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{previewDoc.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-slate-100/90 dark:bg-white/[0.06] hover:bg-white dark:bg-white/[0.1] border border-slate-200/80 dark:border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1 transition"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open in New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100/90 dark:bg-white/[0.06] text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Document Render */}
            <div className="flex-1 bg-slate-50 dark:bg-[#070B0D] p-4 flex items-center justify-center overflow-auto">
              {previewDoc.url.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.title}
                  className="w-full h-full rounded-lg border border-slate-200/85 dark:border-white/[0.08] bg-white"
                />
              ) : (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.title}
                  className="max-h-full max-w-full object-contain rounded-lg shadow-md"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Wallet,
  DollarSign,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  User,
  Stethoscope,
  Building2,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Landmark,
  ShieldCheck,
  Ban,
  Copy,
  Check,
  CreditCard,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { walletApi } from '@/lib/api/wallet';
import {
  AdminWallet,
  AdminTransaction,
  AdminPayout,
  AdminPayoutDetail,
  PayoutStatus,
} from '@/types/wallet';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState<'balances' | 'transactions' | 'payouts'>('balances');

  // Tab 1: Wallets State
  const [wallets, setWallets] = useState<AdminWallet[]>([]);
  const [walletsLoading, setWalletsLoading] = useState(true);
  const [walletSearch, setWalletSearch] = useState('');
  const [walletsPage, setWalletsPage] = useState(1);
  const [walletsTotalPages, setWalletsTotalPages] = useState(1);

  // Tab 2: Transactions State
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [txLoading, setTxLoading] = useState(true);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('all');
  const [txTypeFilter, setTxTypeFilter] = useState('all');
  const [txStartDate, setTxStartDate] = useState('');
  const [txEndDate, setTxEndDate] = useState('');
  const [txPage, setTxPage] = useState(1);
  const [txTotalPages, setTxTotalPages] = useState(1);

  // Tab 3: Payouts Queue State
  const [payouts, setPayouts] = useState<AdminPayout[]>([]);
  const [payoutsLoading, setPayoutsLoading] = useState(true);
  const [payoutStatusFilter, setPayoutStatusFilter] = useState('all');
  const [pendingPayoutsCount, setPendingPayoutsCount] = useState(0);
  const [payoutsPage, setPayoutsPage] = useState(1);
  const [payoutsTotalPages, setPayoutsTotalPages] = useState(1);

  // Modals & Action States
  const [selectedPayout, setSelectedPayout] = useState<AdminPayout | null>(null);
  const [selectedPayoutDetail, setSelectedPayoutDetail] = useState<AdminPayoutDetail | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // 1. Fetch Wallets
  const fetchWallets = useCallback(async () => {
    setWalletsLoading(true);
    try {
      const data = await walletApi.getWallets({
        page: walletsPage,
        limit: 10,
        search: walletSearch,
      });
      setWallets(data.wallets);
      setWalletsTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch wallets:', err);
    } finally {
      setWalletsLoading(false);
    }
  }, [walletsPage, walletSearch]);

  // 2. Fetch Transactions
  const fetchTransactions = useCallback(async () => {
    setTxLoading(true);
    try {
      const data = await walletApi.getTransactions({
        ownerId: selectedOwnerId,
        page: txPage,
        limit: 10,
        type: txTypeFilter,
        startDate: txStartDate,
        endDate: txEndDate,
      });
      setTransactions(data.transactions);
      setTxTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setTxLoading(false);
    }
  }, [selectedOwnerId, txPage, txTypeFilter, txStartDate, txEndDate]);

  // 3. Fetch Payouts
  const fetchPayouts = useCallback(async () => {
    setPayoutsLoading(true);
    try {
      const data = await walletApi.getPayouts({
        page: payoutsPage,
        limit: 10,
        status: payoutStatusFilter,
      });
      setPayouts(data.payouts);
      setPendingPayoutsCount(data.pendingCount || 0);
      setPayoutsTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch payouts:', err);
    } finally {
      setPayoutsLoading(false);
    }
  }, [payoutsPage, payoutStatusFilter]);

  useEffect(() => {
    if (activeTab === 'balances') fetchWallets();
    if (activeTab === 'transactions') fetchTransactions();
    if (activeTab === 'payouts') fetchPayouts();
  }, [activeTab, fetchWallets, fetchTransactions, fetchPayouts]);

  // Open Unmasked Bank Details Modal
  const handleOpenBankDetails = async (p: AdminPayout) => {
    setSelectedPayout(p);
    setSelectedPayoutDetail(null);
    setIsDetailModalOpen(true);
    setDetailLoading(true);
    try {
      const detail = await walletApi.getPayoutDetail(p._id);
      setSelectedPayoutDetail(detail);
    } catch (err) {
      console.error('Failed to fetch unmasked bank details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  // Clipboard Copy Helper
  const handleCopyText = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Open Approve Payout Modal
  const handleOpenApprovePayout = (p: AdminPayout) => {
    setSelectedPayout(p);
    setActionNotice(null);
    setActionError(null);
    setIsApproveOpen(true);
  };

  // Execute Approve Payout
  const handleExecuteApprove = async () => {
    if (!selectedPayout) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await walletApi.approvePayout(selectedPayout._id);
      setActionNotice(res.paymentNotice || 'Payout marked as credited.');
      setIsApproveOpen(false);
      setIsDetailModalOpen(false);
      fetchPayouts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Approve payout failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  // Open Reject Payout Modal
  const handleOpenRejectPayout = (p: AdminPayout) => {
    setSelectedPayout(p);
    setRejectReason('Insufficient documentation / bank rejection');
    setActionError(null);
    setIsRejectOpen(true);
  };

  // Execute Reject Payout
  const handleExecuteReject = async () => {
    if (!selectedPayout) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await walletApi.rejectPayout(selectedPayout._id, rejectReason);
      setIsRejectOpen(false);
      setIsDetailModalOpen(false);
      fetchPayouts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Reject payout failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const getPayoutStatusBadge = (status: PayoutStatus) => {
    switch (status) {
      case 'credited':
        return 'default';
      case 'requested':
      case 'processing':
        return 'warning';
      case 'rejected':
      case 'failed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wallet & Payments Management"
        description="Monitor provider wallet balances, audit transaction ledgers, and process bank payouts."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (activeTab === 'balances') fetchWallets();
              if (activeTab === 'transactions') fetchTransactions();
              if (activeTab === 'payouts') fetchPayouts();
            }}
            className="h-9 gap-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
          </Button>
        }
      />

      {/* Action Notification Banner */}
      {actionNotice && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between animate-in fade-in-80">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-emerald-500 hover:opacity-80">
            ✕
          </button>
        </div>
      )}

      {/* Global Tabs Navigation */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as 'balances' | 'transactions' | 'payouts')}
        className="space-y-6"
      >
        <TabsList className="p-1 rounded-xl">
          <TabsTrigger value="balances" className="text-xs px-4 py-2 rounded-lg gap-2">
            <Wallet className="h-3.5 w-3.5" /> Provider Balances
          </TabsTrigger>
          <TabsTrigger value="transactions" className="text-xs px-4 py-2 rounded-lg gap-2">
            <FileText className="h-3.5 w-3.5" /> Transaction Ledger
          </TabsTrigger>

          <TabsTrigger value="payouts" className="text-xs px-4 py-2 rounded-lg gap-2 relative">
            <Landmark className="h-3.5 w-3.5" /> Payout Requests
            {pendingPayoutsCount > 0 && (
              <Badge variant="live" className="ml-1 text-[9px] px-1.5 py-0">
                {pendingPayoutsCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PROVIDER BALANCES */}
        <TabsContent value="balances" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-emerald-500" />
                  Doctor & Lab Wallet Balances
                </CardTitle>
                <CardDescription className="text-xs">
                  Overview of available earnings and pending holds across registered healthcare providers
                </CardDescription>
              </div>

              <div className="w-full sm:w-72 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <Input
                  type="search"
                  placeholder="Search by provider name..."
                  value={walletSearch}
                  onChange={(e) => {
                    setWalletSearch(e.target.value);
                    setWalletsPage(1);
                  }}
                  className="pl-9 h-9 text-xs"
                />
              </div>
            </CardHeader>

            <CardContent>
              {walletsLoading ? (
                <div className="space-y-3 py-4">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              ) : wallets.length === 0 ? (
                <EmptyState title="No provider wallets found" description="No doctor or lab balances match your search query." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-6 py-3.5">Provider Name</th>
                        <th className="px-6 py-3.5">Type</th>
                        <th className="px-6 py-3.5">Available Balance</th>
                        <th className="px-6 py-3.5">Pending Hold</th>
                        <th className="px-6 py-3.5">Bank Snapshot</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                      {wallets.map((w) => (
                        <tr key={w.ownerId} className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900 dark:text-white">{w.name}</div>
                            <div className="text-[11px] text-slate-500 dark:text-white/50">{w.email || w.phone || ''}</div>
                          </td>

                          <td className="px-6 py-4">
                            <Badge variant={w.ownerType === 'doctor' ? 'default' : 'secondary'} className="capitalize text-[10px]">
                              {w.ownerType}
                            </Badge>
                          </td>

                          <td className="px-6 py-4 font-bold text-emerald-400 text-sm font-mono tabular-nums">
                            {formatCurrency(w.availableBalance)}
                          </td>

                          <td className="px-6 py-4 font-mono tabular-nums text-amber-400">
                            {formatCurrency(w.pendingBalance)}
                          </td>

                          <td className="px-6 py-4 text-slate-700 dark:text-white/70 font-mono text-[11px]">
                            {w.bankDetails?.accountNumberMasked ? (
                              <span>{w.bankDetails.bankName || 'Bank'} ({w.bankDetails.accountNumberMasked})</span>
                            ) : (
                              <span className="text-slate-500 dark:text-white/40 italic">No bank attached</span>
                            )}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedOwnerId(w.ownerId);
                                setActiveTab('transactions');
                              }}
                              className="h-7 px-2 text-[11px] gap-1 text-emerald-400 hover:bg-slate-100/90 dark:bg-white/[0.06]"
                            >
                              <FileText className="h-3 w-3" /> View Ledger
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: TRANSACTION LEDGER */}
        <TabsContent value="transactions">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-emerald-500" />
                  Wallet Transaction Ledger
                </CardTitle>
                <CardDescription className="text-xs">
                  Detailed audit trail of consultation earnings, referral credits, and payout withdrawals
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={txTypeFilter}
                  onChange={(e) => {
                    setTxTypeFilter(e.target.value);
                    setTxPage(1);
                  }}
                  className="h-9 rounded-lg border border-slate-300 dark:border-slate-800 bg-transparent px-3 text-xs dark:bg-slate-900"
                >
                  <option value="all">All Transaction Types</option>
                  <option value="referral_credit">Referral Credits</option>
                  <option value="appointment_fee">Consultation Fees</option>
                  <option value="lab_fee">Lab Test Fees</option>
                  <option value="withdrawal">Withdrawals</option>
                </select>

                {selectedOwnerId !== 'all' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedOwnerId('all')}
                    className="h-9 text-xs text-slate-500"
                  >
                    Clear Filter
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent>
              {txLoading ? (
                <div className="space-y-3 py-4">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              ) : transactions.length === 0 ? (
                <EmptyState title="No transactions found" description="No wallet ledger items match the filters." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-6 py-3.5">Date & Time</th>
                        <th className="px-6 py-3.5">Provider Doctor</th>
                        <th className="px-6 py-3.5">Type</th>
                        <th className="px-6 py-3.5">Amount</th>
                        <th className="px-6 py-3.5">Reference Note</th>
                        <th className="px-6 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                      {transactions.map((tx) => {
                        const isCredit = tx.type === 'referral_credit' || tx.type === 'consultation_fee' || tx.type === 'lab_fee';
                        const doc = typeof tx.doctorId === 'object' ? tx.doctorId : null;

                        return (
                          <tr key={tx._id} className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors">
                            <td className="px-6 py-4 text-slate-500 dark:text-white/50">{formatDate(tx.createdAt)}</td>
                            <td className="px-6 py-4">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {doc?.name || 'Doctor'}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-white/50">{doc?.specialization || ''}</div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge variant={isCredit ? 'default' : 'secondary'} className="capitalize text-[10px]">
                                {tx.type.replace('_', ' ')}
                              </Badge>
                            </td>
                            <td className={`px-6 py-4 font-bold text-sm font-mono tabular-nums ${isCredit ? 'text-emerald-400' : 'text-[#FF5A36]'}`}>
                              {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-white/70">{tx.note || tx.referenceModel || 'N/A'}</td>
                            <td className="px-6 py-4">
                              <Badge variant={tx.status === 'settled' ? 'default' : tx.status === 'reversed' ? 'destructive' : 'warning'} className="capitalize text-[10px]">
                                {tx.status}
                              </Badge>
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
        </TabsContent>

        {/* TAB 3: PAYOUT REQUESTS QUEUE */}
        <TabsContent value="payouts">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-emerald-500" />
                  Payout Withdrawal Requests Queue
                </CardTitle>
                <CardDescription className="text-xs">
                  Review and process bank payout requests submitted by Doctors & Labs
                </CardDescription>
              </div>

              <div className="w-56">
                <select
                  value={payoutStatusFilter}
                  onChange={(e) => {
                    setPayoutStatusFilter(e.target.value);
                    setPayoutsPage(1);
                  }}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:border-[#0D5C53] focus:outline-none"
                >
                  <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">All Payout Statuses</option>
                  <option value="requested" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Requested (Pending)</option>
                  <option value="processing" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Processing</option>
                  <option value="credited" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Credited (Approved)</option>
                  <option value="rejected" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Rejected</option>
                  <option value="failed" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Failed</option>
                </select>
              </div>
            </CardHeader>

            <CardContent>
              {payoutsLoading ? (
                <div className="space-y-3 py-4">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              ) : payouts.length === 0 ? (
                <EmptyState title="No payout requests found" description="No withdrawal requests match the selected status." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-6 py-3.5">Provider Owner</th>
                        <th className="px-6 py-3.5">Role</th>
                        <th className="px-6 py-3.5">Requested Amount</th>
                        <th className="px-6 py-3.5">Total Lifetime Revenue</th>
                        <th className="px-6 py-3.5">Bank Account Snapshot</th>
                        <th className="px-6 py-3.5">Request Date</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                      {payouts.map((p) => (
                        <tr key={p._id} className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900 dark:text-white">{p.ownerName || 'Provider'}</div>
                            <div className="text-[11px] text-slate-500 dark:text-white/50">{p.userId?.email || p.userId?.phone || ''}</div>
                          </td>

                          <td className="px-6 py-4">
                            <Badge variant={p.ownerType === 'doctor' ? 'default' : 'secondary'} className="capitalize text-[10px]">
                              {p.ownerType}
                            </Badge>
                          </td>

                          <td className="px-6 py-4 font-bold text-emerald-400 text-sm font-mono tabular-nums">
                            {formatCurrency(p.amount)}
                          </td>

                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                            {formatCurrency(p.totalLifetimeRevenue || 0)}
                          </td>

                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                                <CreditCard className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                                {p.bank?.bankName || 'Bank'} ({p.bank?.accountNumberMasked || '••••'})
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-white/40 font-mono mt-0.5">
                                Holder: {p.bank?.accountHolderName || 'N/A'} • IFSC: {p.bank?.ifsc || 'N/A'}
                              </p>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-slate-500">{formatDate(p.createdAt)}</td>

                          <td className="px-6 py-4">
                            <Badge variant={getPayoutStatusBadge(p.status)} className="capitalize text-[10px]">
                              {p.status}
                            </Badge>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenBankDetails(p)}
                                title="View Full Unmasked Bank Details"
                                className="h-8 px-2.5 text-xs text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 gap-1"
                              >
                                <Eye className="h-3.5 w-3.5" /> View Details
                              </Button>

                              {(p.status === 'requested' || p.status === 'processing') && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => handleOpenApprovePayout(p)}
                                    className="h-8 px-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleOpenRejectPayout(p)}
                                    className="h-8 px-2 text-xs"
                                  >
                                    <Ban className="h-3.5 w-3.5 mr-1" /> Reject
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* UNMASKED BANK DETAILS & FINANCIAL SUMMARY MODAL */}
      {isDetailModalOpen && selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white animate-in fade-in-80 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-emerald-400" />
                  Payout Processing & Unmasked Credentials
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-white/50 mt-0.5">
                  Provider: <span className="font-semibold text-slate-900 dark:text-white">{selectedPayout.ownerName}</span> ({selectedPayout.ownerType.toUpperCase()})
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsDetailModalOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {detailLoading ? (
              <div className="space-y-3 py-6">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            ) : selectedPayoutDetail ? (
              <div className="space-y-5">
                {/* Financial Context Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08]">
                    <p className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-semibold">Payout Request</p>
                    <p className="text-sm font-bold text-emerald-400 font-mono tabular-nums mt-1">
                      {formatCurrency(selectedPayoutDetail.amount)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08]">
                    <p className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-semibold">Lifetime Revenue</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
                      {formatCurrency(selectedPayoutDetail.totalLifetimeRevenue || 0)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08]">
                    <p className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-semibold font-mono">Paid Out To Date</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-white/70 font-mono tabular-nums mt-1">
                      {formatCurrency(selectedPayoutDetail.totalPaidOut)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08]">
                    <p className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-semibold font-mono">Current Balance</p>
                    <p className="text-sm font-bold text-amber-400 font-mono tabular-nums mt-1">
                      {formatCurrency(selectedPayoutDetail.availableBalance)}
                    </p>
                  </div>
                </div>

                {/* Unmasked Bank Credentials Card */}
                <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-[#070B0D] border border-slate-200/85 dark:border-white/[0.08] space-y-3.5 text-slate-900 dark:text-white">
                  <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-2">
                    <span className="font-bold text-emerald-400 flex items-center gap-1.5 text-xs">
                      <ShieldCheck className="h-4 w-4" /> Unmasked Bank Credentials
                    </span>
                    <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-400">
                      Authorized Admin Access
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Account Number */}
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-semibold uppercase">Bank Account Number</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tracking-wider">
                          {selectedPayoutDetail.fullBankDetails.accountNumber}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyText(selectedPayoutDetail.fullBankDetails.accountNumber, 'accountNumber')}
                          className="h-6 px-2 text-[10px] text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] gap-1"
                        >
                          {copiedField === 'accountNumber' ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" /> <span className="text-emerald-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* IFSC Code */}
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-semibold uppercase">IFSC Code</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tracking-wider uppercase">
                          {selectedPayoutDetail.fullBankDetails.ifscCode}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyText(selectedPayoutDetail.fullBankDetails.ifscCode, 'ifscCode')}
                          className="h-6 px-2 text-[10px] text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] gap-1"
                        >
                          {copiedField === 'ifscCode' ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" /> <span className="text-emerald-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Account Holder Name */}
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-semibold uppercase">Account Holder Name</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-1">
                        {selectedPayoutDetail.fullBankDetails.accountHolderName}
                      </p>
                    </div>

                    {/* Bank Name */}
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-white/40 font-semibold uppercase">Bank Name & Branch</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-1">
                        {selectedPayoutDetail.fullBankDetails.bankName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
                  <span className="text-[10px] text-slate-500 dark:text-white/40">
                    Process external bank transfer manually before marking credited.
                  </span>

                  {(selectedPayout.status === 'requested' || selectedPayout.status === 'processing') ? (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleOpenRejectPayout(selectedPayout)}
                        className="h-8 px-3 text-xs"
                      >
                        <Ban className="h-3.5 w-3.5 mr-1" /> Reject Request
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleOpenApprovePayout(selectedPayout)}
                        className="h-8 px-3 text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve Payout
                      </Button>
                    </div>
                  ) : (
                    <Badge variant={getPayoutStatusBadge(selectedPayout.status)} className="capitalize">
                      {selectedPayout.status}
                    </Badge>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Approve Payout Confirmation Modal */}
      {isApproveOpen && selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Approve Payout Request
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsApproveOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            <div className="space-y-3">
              <p className="text-slate-700 dark:text-white/70">
                Are you sure you want to mark this payout request for{' '}
                <strong className="text-slate-900 dark:text-white">{selectedPayout.ownerName}</strong> as{' '}
                <strong className="text-emerald-400">Credited</strong>?
              </p>

              <div className="p-3 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-1">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500 dark:text-white/50">Requested Amount:</span>
                  <span className="font-bold text-emerald-400 font-mono tabular-nums">
                    {formatCurrency(selectedPayout.amount)}
                  </span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500 dark:text-white/50">Bank Account:</span>
                  <span className="font-mono text-slate-700 dark:text-white/80">
                    {selectedPayout.bank?.bankName} ({selectedPayout.bank?.accountNumberMasked || '••••'})
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px]">
                ⚠️ <strong>Notice:</strong> Marking approved updates internal wallet ledgers. Ensure money transfer was completed via bank portal.
              </div>
            </div>

            {actionError && <div className="text-[#FF5A36] text-xs font-medium">{actionError}</div>}

            <div className="flex items-center justify-end gap-2 border-t border-slate-200/85 dark:border-white/[0.08] pt-3">
              <Button variant="outline" size="sm" onClick={() => setIsApproveOpen(false)} className="h-8 text-xs">
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleExecuteApprove}
                disabled={actionLoading}
                className="h-8 text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white"
              >
                {actionLoading ? 'Approving...' : 'Confirm Approval'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Payout Confirmation Modal */}
      {isRejectOpen && selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-[#FF5A36] flex items-center gap-2">
                <Ban className="h-4 w-4" />
                Reject Payout Request
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsRejectOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            <div className="space-y-3">
              <p className="text-slate-700 dark:text-white/70">
                Rejecting withdrawal request of{' '}
                <strong className="text-slate-900 dark:text-white">{formatCurrency(selectedPayout.amount)}</strong> for{' '}
                <strong className="text-slate-900 dark:text-white">{selectedPayout.ownerName}</strong>.
              </p>

              <div className="space-y-1">
                <label className="font-medium text-slate-700 dark:text-white/70">Reason for Rejection:</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Enter rejection reason to notify provider..."
                  className="w-full h-20 p-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30 text-xs focus:border-[#0D5C53] focus:outline-none"
                />
              </div>
            </div>

            {actionError && <div className="text-[#FF5A36] text-xs font-medium">{actionError}</div>}

            <div className="flex items-center justify-end gap-2 border-t border-slate-200/85 dark:border-white/[0.08] pt-3">
              <Button variant="outline" size="sm" onClick={() => setIsRejectOpen(false)} className="h-8 text-xs">
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleExecuteReject}
                disabled={actionLoading}
                className="h-8 text-xs"
              >
                {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

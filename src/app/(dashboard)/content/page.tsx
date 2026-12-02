'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Bell,
  Image as ImageIcon,
  Send,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Users,
  Smartphone,
  Info,
  Clock,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { contentApi } from '@/lib/api/content';
import { AdminNotificationLog, AdminBanner } from '@/types/content';
import { formatDate } from '@/lib/utils';

export default function ContentPage() {
  const [activeTab, setActiveTab] = useState<'notifications' | 'banners'>('notifications');

  // Push Notification Composer State
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifTarget, setNotifTarget] = useState('all');
  const [isConfirmSendOpen, setIsConfirmSendOpen] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [sendSuccessNotice, setSendSuccessNotice] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // Notification History State
  const [history, setHistory] = useState<AdminNotificationLog[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);

  // Banners State
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [selectedBanner, setSelectedBanner] = useState<AdminBanner | null>(null);
  const [isAddEditBannerOpen, setIsAddEditBannerOpen] = useState(false);
  const [isDeleteBannerOpen, setIsDeleteBannerOpen] = useState(false);

  // Banner Form State
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [bannerTargetUrl, setBannerTargetUrl] = useState('');
  const [bannerOrder, setBannerOrder] = useState('0');
  const [bannerIsActive, setBannerIsActive] = useState(true);
  const [bannerIsEditing, setBannerIsEditing] = useState(false);
  const [bannerActionLoading, setBannerActionLoading] = useState(false);
  const [bannerActionError, setBannerActionError] = useState<string | null>(null);

  // Fetch History
  const fetchNotificationHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await contentApi.getNotificationHistory(historyPage, 10);
      setHistory(data.logs);
      setHistoryTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch notification history:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, [historyPage]);

  // Fetch Banners
  const fetchBanners = useCallback(async () => {
    setBannersLoading(true);
    try {
      const list = await contentApi.getBanners();
      setBanners(list);
    } catch (err) {
      console.error('Failed to fetch banners:', err);
    } finally {
      setBannersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'notifications') fetchNotificationHistory();
    if (activeTab === 'banners') fetchBanners();
  }, [activeTab, fetchNotificationHistory, fetchBanners]);

  // Handle Send Notification Submit
  const handleOpenSendConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle || !notifBody) return;
    setSendError(null);
    setSendSuccessNotice(null);
    setIsConfirmSendOpen(true);
  };

  const handleExecuteSend = async () => {
    setSendLoading(true);
    setSendError(null);

    try {
      const res = await contentApi.sendNotification(notifTitle, notifBody, notifTarget);
      if (res.metrics?.totalTargeted === 0) {
        setSendSuccessNotice(
          `Notice: No active registered device tokens found for target '${notifTarget}'. (0 delivered)`
        );
      } else {
        setSendSuccessNotice(
          `Push broadcast delivered: ${res.metrics?.successCount ?? res.log.recipientCount} succeeded, ${res.metrics?.failedCount ?? 0} failed out of ${res.metrics?.totalTargeted ?? 0} targeted device(s).`
        );
      }
      setNotifTitle('');
      setNotifBody('');
      setIsConfirmSendOpen(false);
      fetchNotificationHistory();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Push notification failed';
      setSendError(msg);
    } finally {
      setSendLoading(false);
    }
  };

  // Open Add Banner
  const handleOpenAddBanner = () => {
    setBannerIsEditing(false);
    setSelectedBanner(null);
    setBannerTitle('');
    setBannerImageUrl('');
    setBannerTargetUrl('');
    setBannerOrder('0');
    setBannerIsActive(true);
    setBannerActionError(null);
    setIsAddEditBannerOpen(true);
  };

  // Open Edit Banner
  const handleOpenEditBanner = (b: AdminBanner) => {
    setBannerIsEditing(true);
    setSelectedBanner(b);
    setBannerTitle(b.title);
    setBannerImageUrl(b.imageUrl);
    setBannerTargetUrl(b.targetUrl || '');
    setBannerOrder(String(b.order || 0));
    setBannerIsActive(b.isActive);
    setBannerActionError(null);
    setIsAddEditBannerOpen(true);
  };

  // Optimistic Toggle Active Status for Banner
  const handleToggleBannerActive = async (b: AdminBanner) => {
    const updatedStatus = !b.isActive;
    // Optimistic UI update
    setBanners((prev) =>
      prev.map((item) => (item._id === b._id ? { ...item, isActive: updatedStatus } : item))
    );

    try {
      await contentApi.updateBanner(b._id, { isActive: updatedStatus });
    } catch (err) {
      console.error('Failed to toggle banner active state:', err);
      // Revert on failure
      fetchBanners();
    }
  };

  // Submit Add/Edit Banner Form
  const handleSubmitBannerForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle || !bannerImageUrl) {
      setBannerActionError('Banner title and image URL are required.');
      return;
    }

    setBannerActionLoading(true);
    setBannerActionError(null);

    try {
      if (bannerIsEditing && selectedBanner) {
        await contentApi.updateBanner(selectedBanner._id, {
          title: bannerTitle,
          imageUrl: bannerImageUrl,
          targetUrl: bannerTargetUrl,
          order: Number(bannerOrder),
          isActive: bannerIsActive,
        });
      } else {
        await contentApi.createBanner({
          title: bannerTitle,
          imageUrl: bannerImageUrl,
          targetUrl: bannerTargetUrl,
          order: Number(bannerOrder),
          isActive: bannerIsActive,
        });
      }

      setIsAddEditBannerOpen(false);
      fetchBanners();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Banner save failed';
      setBannerActionError(msg);
    } finally {
      setBannerActionLoading(false);
    }
  };

  // Handle Delete Banner
  const handleOpenDeleteBanner = (b: AdminBanner) => {
    setSelectedBanner(b);
    setBannerActionError(null);
    setIsDeleteBannerOpen(true);
  };

  const handleExecuteDeleteBanner = async () => {
    if (!selectedBanner) return;
    setBannerActionLoading(true);

    try {
      await contentApi.deleteBanner(selectedBanner._id);
      setIsDeleteBannerOpen(false);
      fetchBanners();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete banner failed';
      setBannerActionError(msg);
    } finally {
      setBannerActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <PageHeader
        title="Content & Notifications Management"
        subtitle="Compose broadcast push notifications and manage mobile app home screen promotional banners."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (activeTab === 'notifications') fetchNotificationHistory();
              if (activeTab === 'banners') fetchBanners();
            }}
            className="text-xs h-9"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-2" /> Refresh
          </Button>
        }
      />

      {/* Tabs Component */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'notifications' | 'banners')}>
        <TabsList className="mb-4">
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-3.5 w-3.5" /> Push Notifications
          </TabsTrigger>
          <TabsTrigger value="banners" className="flex items-center gap-2">
            <ImageIcon className="h-3.5 w-3.5" /> Home Screen Banners
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PUSH NOTIFICATIONS */}
        <TabsContent value="notifications" className="space-y-6">
          {/* Push Notification Composer Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Column */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Send className="h-4 w-4 text-emerald-500" />
                  Compose Push Broadcast
                </CardTitle>
                <CardDescription className="text-xs">
                  Deliver instant FCM push notifications directly to KnockMedic user devices
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sendSuccessNotice && (
                  <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{sendSuccessNotice}</span>
                  </div>
                )}

                {sendError && (
                  <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                    {sendError}
                  </div>
                )}

                <form onSubmit={handleOpenSendConfirm} className="space-y-4">
                  {/* Notification Title */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Notification Title *
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {notifTitle.length}/65
                      </span>
                    </div>
                    <Input
                      type="text"
                      maxLength={65}
                      placeholder="e.g. Free Doctor Consultation Day! 🩺"
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      className="h-9 text-xs"
                      required
                    />
                  </div>

                  {/* Notification Body */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-white/70">
                        Notification Body Message *
                      </label>
                      <span className="text-[10px] text-slate-500 dark:text-white/40 font-mono">
                        {notifBody.length}/240
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={240}
                      placeholder="Book your appointment today with top verified specialists at zero booking fee..."
                      value={notifBody}
                      onChange={(e) => setNotifBody(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] p-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30 focus:outline-none focus:border-[#0D5C53]"
                      required
                    />
                  </div>

                  {/* Target Audience */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-white/70 mb-1">
                      Target Audience
                    </label>
                    <select
                      value={notifTarget}
                      onChange={(e) => setNotifTarget(e.target.value)}
                      className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
                    >
                      <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">All Active App Devices (Broadcast)</option>
                      <option value="patients" disabled className="bg-white dark:bg-[#0E1518] text-slate-500 dark:text-white/40">
                        Patients Segment (Coming Soon)
                      </option>
                      <option value="doctors" disabled className="bg-white dark:bg-[#0E1518] text-slate-500 dark:text-white/40">
                        Doctors Segment (Coming Soon)
                      </option>
                    </select>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={!notifTitle || !notifBody}
                      className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white text-xs h-9"
                    >
                      <Send className="h-3.5 w-3.5 mr-1.5" /> Preview & Send Push
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Mobile Device Mockup Preview Column */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-emerald-500" />
                  Live Mobile Push Preview
                </CardTitle>
                <CardDescription className="text-xs">
                  How this alert appears on user lockscreens
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center items-center pt-2 pb-6">
                <div className="w-full max-w-[260px] bg-[#070709] text-white rounded-3xl p-4 shadow-2xl border-4 border-white/[0.12] space-y-3 font-sans">
                  {/* Status Bar */}
                  <div className="flex justify-between items-center text-[10px] text-white/40 px-1">
                    <span>9:41 AM</span>
                    <span>5G • 100%</span>
                  </div>

                  {/* Lockscreen Notification Card */}
                  <div className="bg-[#0D1117]/95 backdrop-blur-md rounded-2xl p-3.5 shadow-lg border border-white/[0.12] space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="h-5 w-5 rounded-lg bg-[#0D5C53] flex items-center justify-center text-[10px] font-bold text-white">
                          KM
                        </div>
                        <span className="text-[11px] font-bold text-white">KnockMedic</span>
                      </div>
                      <span className="text-[9px] text-white/40">now</span>
                    </div>

                    <h4 className="text-xs font-semibold text-white leading-tight pt-1">
                      {notifTitle || 'Notification Title'}
                    </h4>
                    <p className="text-[10px] text-white/70 leading-snug line-clamp-3">
                      {notifBody || 'Notification body text preview will be rendered here.'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notification History Log Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-500" />
                Notification Broadcast History
              </CardTitle>
              <CardDescription className="text-xs">
                Log of past admin push notifications sent to devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="space-y-3 py-4">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              ) : history.length === 0 ? (
                <EmptyState
                  title="No notifications sent yet"
                  description="Use the composer above to send your first broadcast push notification."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-6 py-3.5">Notification Details</th>
                        <th className="px-6 py-3.5">Target</th>
                        <th className="px-6 py-3.5">Recipients Delivered</th>
                        <th className="px-6 py-3.5">Sent By Admin</th>
                        <th className="px-6 py-3.5">Date & Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                      {history.map((log) => (
                        <tr key={log._id} className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900 dark:text-white">{log.title}</div>
                            <div className="text-[11px] text-slate-500 dark:text-white/50 truncate max-w-sm">{log.body}</div>
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="outline" className="capitalize text-[10px]">
                              {log.target}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-[#10B981] font-mono tabular-nums text-xs">
                              {log.successCount ?? log.recipientCount} succeeded
                            </div>
                            {log.failedCount ? (
                              <div className="text-[10px] text-[#FF5A36] font-mono tabular-nums">
                                {log.failedCount} failed
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-500 dark:text-white/40 font-mono">
                                0 failures
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-slate-700 dark:text-white/70">
                            {log.sentByName || log.sentBy?.name || 'Admin'}
                          </td>
                          <td className="px-6 py-4 text-slate-500 dark:text-white/50">{formatDate(log.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: PROMO BANNERS */}
        <TabsContent value="banners">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-emerald-500" />
                  Home Screen Promotional Banners
                </CardTitle>
                <CardDescription className="text-xs">
                  Manage active banner carousels displayed on the KnockMedic mobile app homepage
                </CardDescription>
              </div>

              <Button
                size="sm"
                onClick={handleOpenAddBanner}
                className="text-xs h-9 bg-[#0D5C53] hover:bg-[#1A7A6F] text-white font-medium shadow-xs"
              >
                <Plus className="h-4 w-4 mr-1.5" /> Add New Banner
              </Button>
            </CardHeader>
            <CardContent>
              {bannersLoading ? (
                <div className="space-y-3 py-4">
                  <Skeleton className="h-16 w-full rounded-lg" />
                  <Skeleton className="h-16 w-full rounded-lg" />
                </div>
              ) : banners.length === 0 ? (
                <EmptyState
                  title="No banners created yet"
                  description="Click 'Add New Banner' to create your first promotional banner."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-6 py-3.5">Thumbnail</th>
                        <th className="px-6 py-3.5">Banner Title & Target Link</th>
                        <th className="px-6 py-3.5">Order</th>
                        <th className="px-6 py-3.5">Active Status</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                      {banners.map((b) => (
                        <tr key={b._id} className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors">
                          {/* Thumbnail */}
                          <td className="px-6 py-4">
                            <img
                              src={b.imageUrl}
                              alt={b.title}
                              className="h-12 w-24 object-cover rounded-lg border border-slate-200 dark:border-white/10 shadow-xs"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                   'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=300';
                              }}
                            />
                          </td>

                          {/* Title & Link */}
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900 dark:text-white">{b.title}</div>
                            <div className="text-[11px] text-slate-500 dark:text-white/50 flex items-center gap-1 mt-0.5">
                              <ExternalLink className="h-3 w-3 text-slate-500 dark:text-white/40" />
                              {b.targetUrl || 'No deep-link'}
                            </div>
                          </td>

                          {/* Order Priority */}
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{b.order || 0}</td>

                          {/* Optimistic Active Toggle */}
                          <td className="px-6 py-4">
                            <button
                              type="button"
                              onClick={() => handleToggleBannerActive(b)}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                b.isActive ? 'bg-[#10B981]' : 'bg-white/15'
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                                  b.isActive ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenEditBanner(b)}
                                className="h-8 px-2 text-xs"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleOpenDeleteBanner(b)}
                                className="h-8 px-2 text-xs"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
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

      {/* Confirm Send Notification Modal */}
      {isConfirmSendOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Confirm Push Notification Broadcast
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsConfirmSendOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100/90 dark:bg-white/[0.06]">
                ✕
              </Button>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-[rgba(245,158,11,0.25)] text-amber-400 space-y-2">
              <p className="font-semibold">Broadcast Warning</p>
              <p className="text-[11px] text-amber-300/80">
                You are about to send a live push notification to <strong>ALL registered app devices</strong>:
              </p>
              <div className="bg-slate-50/85 dark:bg-white/[0.04] p-2.5 rounded-lg border border-slate-200/85 dark:border-white/[0.08] mt-1 font-sans">
                <p className="font-bold text-slate-900 dark:text-white">{notifTitle}</p>
                <p className="text-slate-600 dark:text-white/60 text-[11px] mt-0.5">{notifBody}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsConfirmSendOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleExecuteSend} disabled={sendLoading} className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                {sendLoading ? 'Broadcasting...' : 'Confirm & Send Broadcast'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Banner Modal Dialog */}
      {isAddEditBannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white animate-in zoom-in-95 duration-150 my-8">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[#10B981]" />
                {bannerIsEditing ? 'Edit Banner' : 'Add New Home Banner'}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsAddEditBannerOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100/90 dark:bg-white/[0.06]">
                ✕
              </Button>
            </div>

            {bannerActionError && (
              <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">
                {bannerActionError}
              </div>
            )}

            <form onSubmit={handleSubmitBannerForm} className="space-y-4">
              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Banner Label / Title *</label>
                <Input
                  type="text"
                  placeholder="e.g. 20% Off Full Body Health Package"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  className="h-9 text-xs border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Image URL *</label>
                <Input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={bannerImageUrl}
                  onChange={(e) => setBannerImageUrl(e.target.value)}
                  className="h-9 text-xs border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30"
                  required
                />
              </div>

              {bannerImageUrl && (
                <div className="p-2 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08]">
                  <span className="text-[10px] text-slate-500 dark:text-white/40 block mb-1">Image Preview:</span>
                  <img src={bannerImageUrl} alt="Preview" className="h-20 w-full object-cover rounded-lg" />
                </div>
              )}

              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Target Deep-Link / URL</label>
                <Input
                  type="text"
                  placeholder="knockmedic://labs/package-123 or https://..."
                  value={bannerTargetUrl}
                  onChange={(e) => setBannerTargetUrl(e.target.value)}
                  className="h-9 text-xs border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Display Priority Order</label>
                  <Input
                    type="number"
                    value={bannerOrder}
                    onChange={(e) => setBannerOrder(e.target.value)}
                    className="h-9 text-xs border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30"
                  />
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="bannerActive"
                    checked={bannerIsActive}
                    onChange={(e) => setBannerIsActive(e.target.checked)}
                    className="rounded border-white/20 bg-slate-50/85 dark:bg-white/[0.04] text-[#0D5C53] focus:ring-[#0D5C53] h-4 w-4"
                  />
                  <label htmlFor="bannerActive" className="text-slate-700 dark:text-white/70 font-medium cursor-pointer">
                    Active Immediately
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAddEditBannerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={bannerActionLoading} className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                  {bannerActionLoading ? 'Saving...' : bannerIsEditing ? 'Update Banner' : 'Create Banner'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Banner Modal Dialog */}
      {isDeleteBannerOpen && selectedBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-[#FF5A36] flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                Confirm Banner Deletion
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsDeleteBannerOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100/90 dark:bg-white/[0.06]">
                ✕
              </Button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] space-y-1">
              <p className="font-semibold">Confirm Deletion</p>
              <p className="text-[11px] text-slate-700 dark:text-white/70">Are you sure you want to delete banner '{selectedBanner.title}'?</p>
            </div>

            {bannerActionError && <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">{bannerActionError}</div>}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsDeleteBannerOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleExecuteDeleteBanner} disabled={bannerActionLoading}>
                {bannerActionLoading ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

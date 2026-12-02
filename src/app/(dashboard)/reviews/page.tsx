'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  MessageSquare,
  Star,
  Search,
  Filter,
  RefreshCw,
  Eye,
  CheckCircle2,
  Trash2,
  Calendar,
  AlertTriangle,
  Stethoscope,
  Building2,
  User,
  Info,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { reviewsApi } from '@/lib/api/reviews';
import { AdminReview } from '@/types/review';
import { formatDate } from '@/lib/utils';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [targetTypeFilter, setTargetTypeFilter] = useState('all');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');

  // Modal States
  const [selectedReview, setSelectedReview] = useState<AdminReview | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    setRefreshing(true);
    try {
      let minRating: number | undefined = undefined;
      let maxRating: number | undefined = undefined;
      if (ratingFilter !== 'all') {
        minRating = Number(ratingFilter);
        maxRating = Number(ratingFilter);
      }

      const data = await reviewsApi.getReviews({
        page: currentPage,
        limit: 10,
        search: searchQuery,
        minRating,
        maxRating,
        targetType: targetTypeFilter,
        startDate: startDateFilter,
        endDate: endDateFilter,
      });

      setReviews(data.reviews);
      setTotalRecords(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch reviews for moderation:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, searchQuery, ratingFilter, targetTypeFilter, startDateFilter, endDateFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleOpenDetail = (rev: AdminReview) => {
    setSelectedReview(rev);
    setIsDetailOpen(true);
  };

  const handleOpenDelete = (rev: AdminReview) => {
    setSelectedReview(rev);
    setActionNotice(null);
    setActionError(null);
    setIsDeleteOpen(true);
  };

  const handleApproveReview = async (rev: AdminReview) => {
    try {
      await reviewsApi.approveReview(rev._id);
      fetchReviews();
    } catch (err) {
      console.error('Failed to approve review:', err);
    }
  };

  const handleExecuteDelete = async () => {
    if (!selectedReview) return;
    setActionLoading(true);
    setActionError(null);

    try {
      const res = await reviewsApi.deleteReview(selectedReview._id);
      setActionNotice(res.message || 'Review removed and rating recalculated.');
      setTimeout(() => {
        setIsDeleteOpen(false);
        fetchReviews();
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete review failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  // Helper to render Yellow Star Icons
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5 text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3.5 w-3.5 ${
              star <= rating ? 'fill-amber-400 text-amber-400' : 'text-white/15'
            }`}
          />
        ))}
        <span className="text-[11px] font-bold text-slate-700 dark:text-white/70 ml-1">
          {rating}.0
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <PageHeader
        title="Reviews Moderation Queue"
        subtitle="Monitor and moderate patient reviews and rating feedback across Doctors and Hospitals."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchReviews}
            disabled={refreshing}
            className="text-xs h-9"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Queue
          </Button>
        }
      />

      {/* Notice Banner */}
      <div className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] text-slate-700 dark:text-white/70 flex items-start gap-2.5 text-xs">
        <Info className="h-4 w-4 shrink-0 text-[#0F77FF] mt-0.5" />
        <span>
          <strong>Moderation Note:</strong> Reviews are stored directly within provider profiles.
          Deleting a review automatically recalculates the provider's aggregate rating and review count.
        </span>
      </div>

      {/* Filter Toolbar Card */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search Box */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/40" />
              <Input
                type="search"
                placeholder="Search patient, provider or comment..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Rating Filter */}
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-slate-500 dark:text-white/40 shrink-0" />
              <select
                value={ratingFilter}
                onChange={(e) => {
                  setRatingFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
              >
                <option value="all">All Rating Stars</option>
                <option value="5">5 Stars (Excellent)</option>
                <option value="4">4 Stars (Good)</option>
                <option value="3">3 Stars (Average)</option>
                <option value="2">2 Stars (Poor)</option>
                <option value="1">1 Star (Critical)</option>
              </select>
            </div>

            {/* Target Type Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500 dark:text-white/40 shrink-0" />
              <select
                value={targetTypeFilter}
                onChange={(e) => {
                  setTargetTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
              >
                <option value="all">All Provider Types</option>
                <option value="doctor">Doctors Only</option>
                <option value="hospital">Hospitals Only</option>
              </select>
            </div>

            {/* Reset Filters */}
            <div className="flex items-center justify-end">
              {(searchQuery || ratingFilter !== 'all' || targetTypeFilter !== 'all') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setRatingFilter('all');
                    setTargetTypeFilter('all');
                    setCurrentPage(1);
                  }}
                  className="h-9 text-xs text-[#FF5A36] hover:text-[#FF5A36]/80 px-2"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Reviews Data Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-500" />
              Reviews Queue
            </CardTitle>
            <CardDescription className="text-xs">
              Showing {reviews.length} of {totalRecords} total patient reviews
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3 py-4">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : reviews.length === 0 ? (
            <EmptyState
              title="No reviews found"
              description="No patient feedback reviews match your selected filters."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-3.5">Reviewer Patient</th>
                    <th className="px-6 py-3.5">Target Provider</th>
                    <th className="px-6 py-3.5">Rating Stars</th>
                    <th className="px-6 py-3.5">Comment Snippet</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                  {reviews.map((rev) => (
                    <tr
                      key={rev._id}
                      className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors"
                    >
                      {/* Reviewer Patient */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                          {rev.patientName || 'Anonymous Patient'}
                        </div>
                      </td>

                      {/* Target Provider */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          {rev.targetType === 'doctor' ? (
                            <Stethoscope className="h-3.5 w-3.5 text-[#10B981]" />
                          ) : (
                            <Building2 className="h-3.5 w-3.5 text-[#0F77FF]" />
                          )}
                          {rev.targetName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-white/50 capitalize">
                          {rev.specialization || rev.targetType}
                        </div>
                      </td>

                      {/* Rating Stars */}
                      <td className="px-6 py-4">{renderStars(rev.rating)}</td>

                      {/* Comment Snippet */}
                      <td className="px-6 py-4 max-w-xs">
                        <p
                          onClick={() => handleOpenDetail(rev)}
                          className="truncate text-slate-700 dark:text-white/80 hover:text-[#10B981] cursor-pointer"
                          title="Click to view full comment"
                        >
                          "{rev.comment || 'No written comment provided'}"
                        </p>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-slate-500 dark:text-white/50">{formatDate(rev.createdAt)}</td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDetail(rev)}
                            title="View Full Comment"
                            className="h-8 px-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" /> View
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApproveReview(rev)}
                            title="Approve / Keep Review"
                            className="h-8 px-2 text-xs text-[#10B981] border-[rgba(16,185,129,0.3)] hover:bg-[rgba(16,185,129,0.1)]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleOpenDelete(rev)}
                            title="Delete Review"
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200/70 dark:border-white/[0.06] text-xs mt-4">
              <span className="text-slate-500 dark:text-white/50">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 px-3"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-8 px-3"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Full Comment Modal Dialog */}
      {isDetailOpen && selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white animate-in zoom-in-95 duration-150 my-8">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#10B981]" />
                Review Feedback Detail
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsDetailOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100/90 dark:bg-white/[0.06]">
                ✕
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08]">
              <div>
                <span className="text-slate-500 dark:text-white/40 block text-[10px]">Reviewer Patient:</span>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedReview.patientName || 'Anonymous Patient'}
                </p>
              </div>

              <div>
                <span className="text-slate-500 dark:text-white/40 block text-[10px]">Target Provider:</span>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedReview.targetName} ({selectedReview.targetType})
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-white/60 font-semibold">Rating Score:</span>
                {renderStars(selectedReview.rating)}
              </div>

              <div className="pt-2">
                <span className="text-slate-600 dark:text-white/60 font-semibold block mb-1">Full Comment Feedback:</span>
                <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-white/[0.04] text-white/90 text-xs border border-slate-200/85 dark:border-white/[0.08] leading-relaxed font-sans">
                  "{selectedReview.comment || 'No written text provided.'}"
                </div>
              </div>

              <div className="text-[10px] text-slate-500 dark:text-white/40 text-right pt-1">
                Submitted on: {formatDate(selectedReview.createdAt)}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" onClick={() => setIsDetailOpen(false)} className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Review Confirmation Modal Dialog */}
      {isDeleteOpen && selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-[#FF5A36] flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                Confirm Review Removal
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsDeleteOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white hover:bg-slate-100/90 dark:bg-white/[0.06]">
                ✕
              </Button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] space-y-1">
              <p className="font-semibold">Rating Recalculation Notice</p>
              <p className="text-[11px] text-slate-700 dark:text-white/70">
                Deleting this {selectedReview.rating}-star review for <strong>{selectedReview.targetName}</strong> is permanent and will automatically trigger a recalculation of their aggregate public rating.
              </p>
            </div>

            {actionNotice && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-[rgba(16,185,129,0.3)] text-[#10B981] text-xs font-semibold">
                {actionNotice}
              </div>
            )}

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">
                {actionError}
              </div>
            )}

            {!actionNotice && (
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setIsDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" size="sm" onClick={handleExecuteDelete} disabled={actionLoading} className="bg-rose-50 dark:bg-rose-500/15 text-[#FF5A36] border border-[rgba(255,90,54,0.3)] hover:bg-[rgba(255,90,54,0.25)]">
                  {actionLoading ? 'Deleting...' : 'Confirm Permanent Removal'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

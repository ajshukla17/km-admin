'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  TestTube2,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  Building2,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Unlink,
  ExternalLink,
  Info,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { labCatalogApi } from '@/lib/api/labCatalog';
import { AdminLabTest, AdminLab, LabPricingMapping } from '@/types/labCatalog';
import { formatCurrency } from '@/lib/utils';

export default function LabCatalogPage() {
  const [tests, setTests] = useState<AdminLabTest[]>([]);
  const [partnerLabs, setPartnerLabs] = useState<AdminLab[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal States
  const [selectedTest, setSelectedTest] = useState<AdminLabTest | null>(null);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Pricing Mappings State
  const [pricingMappings, setPricingMappings] = useState<LabPricingMapping[]>([]);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [selectedLabToLink, setSelectedLabToLink] = useState('');
  const [newLabPrice, setNewLabPrice] = useState('');

  // Form States for Add/Edit
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Blood');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formSampleType, setFormSampleType] = useState('Blood');
  const [formFastingRequired, setFormFastingRequired] = useState(false);
  const [formReportTimeHours, setFormReportTimeHours] = useState('24');
  const [formIsEditing, setFormIsEditing] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchTests = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await labCatalogApi.getLabTests({
        page: currentPage,
        limit: 10,
        search: searchQuery,
        category: categoryFilter,
      });

      setTests(data.tests);
      setTotalRecords(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('Failed to fetch lab tests catalog:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, searchQuery, categoryFilter]);

  const fetchLabsList = async () => {
    try {
      const labs = await labCatalogApi.getLabs();
      setPartnerLabs(labs);
    } catch (err) {
      console.error('Failed to fetch partner labs:', err);
    }
  };

  useEffect(() => {
    fetchTests();
    fetchLabsList();
  }, [fetchTests]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormIsEditing(false);
    setSelectedTest(null);
    setFormName('');
    setFormCategory('Blood');
    setFormDescription('');
    setFormPrice('');
    setFormSampleType('Blood');
    setFormFastingRequired(false);
    setFormReportTimeHours('24');
    setActionError(null);
    setIsAddEditOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (testItem: AdminLabTest) => {
    setFormIsEditing(true);
    setSelectedTest(testItem);
    setFormName(testItem.name);
    setFormCategory(testItem.category || 'Blood');
    setFormDescription(testItem.description || '');
    setFormPrice(String(testItem.minPrice || testItem.samplePrice || 0));
    setFormSampleType(testItem.sampleType || 'Blood');
    setFormFastingRequired(Boolean(testItem.fastingRequired));
    setFormReportTimeHours(String(testItem.reportTimeHours || 24));
    setActionError(null);
    setIsAddEditOpen(true);
  };

  // Open Pricing Modal
  const handleOpenPricing = async (testItem: AdminLabTest) => {
    setSelectedTest(testItem);
    setIsPricingOpen(true);
    setPricingLoading(true);
    setSelectedLabToLink('');
    setNewLabPrice(String(testItem.minPrice || 500));
    try {
      const mappings = await labCatalogApi.getTestPricing(testItem.name);
      setPricingMappings(mappings);
    } catch (err) {
      console.error('Failed to fetch test pricing:', err);
    } finally {
      setPricingLoading(false);
    }
  };

  // Open Delete Modal
  const handleOpenDelete = (testItem: AdminLabTest) => {
    setSelectedTest(testItem);
    setActionError(null);
    setIsDeleteOpen(true);
  };

  // Submit Add / Edit Form
  const handleSubmitAddEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPrice || Number(formPrice) <= 0) {
      setActionError('Please enter a valid test name and positive price.');
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      if (formIsEditing && selectedTest) {
        await labCatalogApi.updateLabTest(selectedTest.name, {
          name: formName,
          category: formCategory,
          description: formDescription,
          sampleType: formSampleType,
          fastingRequired: formFastingRequired,
          reportTimeHours: Number(formReportTimeHours),
          price: Number(formPrice),
        });
      } else {
        await labCatalogApi.createLabTest({
          name: formName,
          category: formCategory,
          description: formDescription,
          price: Number(formPrice),
          sampleType: formSampleType,
          fastingRequired: formFastingRequired,
          reportTimeHours: Number(formReportTimeHours),
        });
      }

      setIsAddEditOpen(false);
      fetchTests();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Save test failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Link Lab Mapping
  const handleLinkLabMapping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest || !selectedLabToLink || !newLabPrice) return;

    setPricingLoading(true);
    try {
      await labCatalogApi.updateTestPricing(selectedTest.name, {
        labId: selectedLabToLink,
        price: Number(newLabPrice),
      });

      const updatedMappings = await labCatalogApi.getTestPricing(selectedTest.name);
      setPricingMappings(updatedMappings);
      setSelectedLabToLink('');
      fetchTests();
    } catch (err: unknown) {
      console.error('Failed to link lab:', err);
    } finally {
      setPricingLoading(false);
    }
  };

  // Submit Unlink Lab Mapping
  const handleUnlinkLab = async (labId: string) => {
    if (!selectedTest) return;
    setPricingLoading(true);
    try {
      await labCatalogApi.updateTestPricing(selectedTest.name, {
        labId,
        action: 'unlink',
      });
      const updatedMappings = await labCatalogApi.getTestPricing(selectedTest.name);
      setPricingMappings(updatedMappings);
      fetchTests();
    } catch (err) {
      console.error('Failed to unlink lab:', err);
    } finally {
      setPricingLoading(false);
    }
  };

  // Submit Delete Test
  const handleExecuteDelete = async () => {
    if (!selectedTest) return;
    setActionLoading(true);
    setActionError(null);

    try {
      await labCatalogApi.deleteLabTest(selectedTest.name);
      setIsDeleteOpen(false);
      fetchTests();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete failed';
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <PageHeader
        title="Lab Catalog Management"
        subtitle="Manage master lab test catalog, prep requirements, and lab-specific pricing mappings."
        action={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchTests}
              disabled={refreshing}
              className="text-xs h-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            <Button
              size="sm"
              onClick={handleOpenAdd}
              className="text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-xs"
            >
              <Plus className="h-4 w-4 mr-1.5" /> Add New Test
            </Button>
          </div>
        }
      />

      {/* Filter Toolbar Card */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search test by name..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500 dark:text-white/40 shrink-0" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
              >
                <option value="all" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">All Categories</option>
                <option value="Blood" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Blood</option>
                <option value="Urine" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Urine</option>
                <option value="Imaging" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Imaging</option>
                <option value="Diabetes" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Diabetes</option>
                <option value="Thyroid" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Thyroid</option>
                <option value="Full Body Checkup" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Full Body Checkup</option>
                <option value="Other" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Other</option>
              </select>
            </div>

            {/* Reset Button */}
            <div className="flex justify-end">
              {(searchQuery || categoryFilter !== 'all') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                    setCurrentPage(1);
                  }}
                  className="h-9 text-xs text-rose-500 hover:text-rose-600 px-2"
                >
                  Reset Filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Lab Tests Data Table Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <TestTube2 className="h-4 w-4 text-emerald-500" />
              Lab Test Catalog
            </CardTitle>
            <CardDescription className="text-xs">
              Showing {tests.length} of {totalRecords} total test entries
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
          ) : tests.length === 0 ? (
            <EmptyState
              title="No tests in the catalog yet"
              description="Click 'Add New Test' to create your first lab test entry."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-3.5">Test Name & Category</th>
                    <th className="px-6 py-3.5">Description</th>
                    <th className="px-6 py-3.5">Prep & Report Time</th>
                    <th className="px-6 py-3.5">Offering Labs</th>
                    <th className="px-6 py-3.5">Price Range</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                  {tests.map((t) => (
                    <tr
                      key={t.name}
                      className="hover:bg-slate-50/85 dark:bg-white/[0.04] transition-colors"
                    >
                      {/* Test Name & Category */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <TestTube2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          {t.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-white/50 mt-0.5">
                          <Badge variant="outline" className="text-[9px]">
                            {t.category || 'General'}
                          </Badge>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="px-6 py-4 max-w-xs truncate text-slate-700 dark:text-white/70">
                        {t.description || 'No description available'}
                      </td>

                      {/* Prep Instructions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-white/80">
                          <Clock className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                          <span>{t.reportTimeHours || 24}h report time</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-white/50 mt-0.5">
                          Sample: {t.sampleType || 'Blood'} • Fasting:{' '}
                          {t.fastingRequired ? 'Yes' : 'No'}
                        </div>
                      </td>

                      {/* Offering Labs Count */}
                      <td className="px-6 py-4">
                        <Badge variant="default" className="text-[10px]">
                          {t.offeringLabsCount || 1} Partner Labs
                        </Badge>
                      </td>

                      {/* Price Range */}
                      <td className="px-6 py-4 font-semibold text-emerald-400">
                        {t.minPrice === t.maxPrice
                          ? formatCurrency(t.minPrice || t.samplePrice || 0)
                          : `${formatCurrency(t.minPrice || 0)} - ${formatCurrency(t.maxPrice || 0)}`}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenPricing(t)}
                            title="Manage Pricing Per Lab"
                            className="h-8 px-2 text-xs text-blue-600 dark:text-blue-400"
                          >
                            <DollarSign className="h-3.5 w-3.5 mr-1" /> Pricing
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEdit(t)}
                            title="Edit Test Details"
                            className="h-8 px-2 text-xs"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleOpenDelete(t)}
                            title="Delete Test"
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 text-xs mt-4">
              <span className="text-slate-500">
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

      {/* Add / Edit Test Modal Dialog */}
      {isAddEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white animate-in zoom-in-95 duration-150 my-8">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TestTube2 className="h-4 w-4 text-emerald-400" />
                {formIsEditing ? 'Edit Lab Test' : 'Add New Lab Test'}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsAddEditOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSubmitAddEdit} className="space-y-4">
              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Test Name *</label>
                <Input
                  type="text"
                  placeholder="e.g. Complete Blood Count (CBC)"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
                  >
                    <option value="Blood" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Blood</option>
                    <option value="Urine" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Urine</option>
                    <option value="Imaging" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Imaging</option>
                    <option value="Diabetes" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Diabetes</option>
                    <option value="Thyroid" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Thyroid</option>
                    <option value="Full Body Checkup" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Full Body Checkup</option>
                    <option value="Other" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Base Price (INR ₹) *</label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="500"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Description / Prep Instructions</label>
                <textarea
                  rows={3}
                  placeholder="8-10 hours overnight fasting required..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-white/[0.04] p-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-white/30 focus:outline-none focus:border-[#0D5C53]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Sample Type</label>
                  <Input
                    type="text"
                    placeholder="e.g. Blood, Urine"
                    value={formSampleType}
                    onChange={(e) => setFormSampleType(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-white/60 font-semibold mb-1">Report Delivery Time (Hours)</label>
                  <Input
                    type="number"
                    min="1"
                    value={formReportTimeHours}
                    onChange={(e) => setFormReportTimeHours(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="fasting"
                  checked={formFastingRequired}
                  onChange={(e) => setFormFastingRequired(e.target.checked)}
                  className="rounded border-white/20 text-[#0D5C53] focus:ring-[#0D5C53] h-4 w-4 bg-slate-50/85 dark:bg-white/[0.04]"
                />
                <label htmlFor="fasting" className="text-slate-700 dark:text-white/80 font-medium">
                  Fasting Required (8-12 hours overnight)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200/85 dark:border-white/[0.08]">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAddEditOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={actionLoading} className="bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                  {actionLoading ? 'Saving...' : formIsEditing ? 'Update Test' : 'Create Test'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Per-Test Pricing & Lab Mapping Drawer Modal */}
      {isPricingOpen && selectedTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white animate-in zoom-in-95 duration-150 my-8">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-400" />
                  Lab Pricing Mappings for '{selectedTest.name}'
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-white/50 mt-0.5">Configure lab-specific pricing per partner diagnostic center</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsPricingOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            {/* Link New Lab Box */}
            <form onSubmit={handleLinkLabMapping} className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-white/[0.03] border border-slate-200/85 dark:border-white/[0.08] space-y-3">
              <span className="font-semibold text-slate-900 dark:text-white block">Link New Partner Lab</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={selectedLabToLink}
                  onChange={(e) => setSelectedLabToLink(e.target.value)}
                  className="sm:col-span-2 h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white px-3 text-xs focus:outline-none focus:border-[#0D5C53]"
                >
                  <option value="" className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">-- Select Partner Lab --</option>
                  {partnerLabs.map((lab) => (
                    <option key={lab._id} value={lab._id} className="bg-white dark:bg-[#0E1518] text-slate-900 dark:text-white">
                      {lab.name} ({lab.city || 'Lab'})
                    </option>
                  ))}
                </select>

                <Input
                  type="number"
                  placeholder="Price ₹"
                  value={newLabPrice}
                  onChange={(e) => setNewLabPrice(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={pricingLoading || !selectedLabToLink} className="h-8 text-xs bg-[#0D5C53] hover:bg-[#1A7A6F] text-white">
                  + Link Lab Mapping
                </Button>
              </div>
            </form>

            {/* Current Offering Labs Table */}
            {pricingLoading ? (
              <Skeleton className="h-24 w-full rounded-lg" />
            ) : pricingMappings.length === 0 ? (
              <EmptyState title="No lab mappings yet" description="This test is not currently linked to any partner lab." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 dark:bg-white/[0.05] border-b border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-white/40 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Partner Lab</th>
                      <th className="px-4 py-2.5">City</th>
                      <th className="px-4 py-2.5">Mapped Price</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] font-medium">
                    {pricingMappings.map((m) => (
                      <tr key={m.labId} className="hover:bg-slate-50/85 dark:bg-white/[0.04]">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{m.labName}</td>
                        <td className="px-4 py-3 text-slate-500 dark:text-white/50">{m.city}</td>
                        <td className="px-4 py-3 font-bold text-emerald-400">{formatCurrency(m.price)}</td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleUnlinkLab(m.labId)}
                            className="h-7 px-2 text-[10px]"
                          >
                            <Unlink className="h-3 w-3 mr-1" /> Unlink
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
              <Button size="sm" onClick={() => setIsPricingOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Test Modal Dialog */}
      {isDeleteOpen && selectedTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#0E1518] border border-slate-200 dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-xs text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200/85 dark:border-white/[0.08] pb-3">
              <h3 className="text-sm font-bold text-[#FF5A36] flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                Confirm Test Deletion
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setIsDeleteOpen(false)} className="h-7 w-7 p-0 text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white">
                ✕
              </Button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] space-y-1">
              <p className="font-semibold">Warning: Removing '{selectedTest.name}'</p>
              <p className="text-[11px] text-slate-700 dark:text-white/70">
                This will delete the test entry and remove pricing mappings across all {selectedTest.offeringLabsCount || 1} offering partner labs.
              </p>
            </div>

            {actionError && <div className="p-3 rounded-lg bg-rose-50/90 dark:bg-rose-500/10 border border-[rgba(255,90,54,0.25)] text-[#FF5A36] text-xs">{actionError}</div>}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/85 dark:border-white/[0.08]">
              <Button variant="outline" size="sm" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleExecuteDelete} disabled={actionLoading}>
                {actionLoading ? 'Deleting...' : 'Confirm Deletion'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

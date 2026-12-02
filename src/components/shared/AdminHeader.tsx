'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Bell,
  User as UserIcon,
  LogOut,
  ChevronDown,
  UserCheck,
  Siren,
  Wallet,
  GitPullRequest,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminApi, AdminAlertItem } from '@/lib/api/admin';

export function AdminHeader() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [alertsDropdownOpen, setAlertsDropdownOpen] = useState(false);

  // Alerts Summary State
  const [totalAlerts, setTotalAlerts] = useState(0);
  const [alertItems, setAlertItems] = useState<AdminAlertItem[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  const fetchAlertsSummary = useCallback(async () => {
    setAlertsLoading(true);
    try {
      const data = await adminApi.getAlertsSummary();
      setTotalAlerts(data.totalPendingAlerts || 0);
      setAlertItems(data.items || []);
    } catch (err) {
      console.error('Failed to fetch admin alerts summary:', err);
    } finally {
      setAlertsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlertsSummary();
  }, [fetchAlertsSummary]);

  const handleNavigateAlert = (href: string) => {
    setAlertsDropdownOpen(false);
    router.push(href);
  };

  const getAlertIcon = (category: string) => {
    switch (category) {
      case 'emergency':
        return Siren;
      case 'verification':
        return UserCheck;
      case 'finance':
        return Wallet;
      case 'compliance':
        return GitPullRequest;
      default:
        return AlertCircle;
    }
  };

  const getCategoryBadgeVariant = (category: string) => {
    switch (category) {
      case 'emergency':
        return 'sos';
      case 'verification':
        return 'warning';
      case 'finance':
        return 'finance';
      default:
        return 'info';
    }
  };

  return (
    <header className="h-16 border-b border-[rgba(255,255,255,0.08)] bg-[rgba(4,7,6,0.8)] backdrop-blur-md sticky top-0 z-20 px-6 flex items-center justify-between select-none">
      {/* Global Search Bar */}
      <div className="w-72 sm:w-80 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[rgba(255,255,255,0.3)]" />
        <Input
          type="search"
          placeholder="Search doctors, patients, SOS..."
          className="pl-10 h-9 text-xs bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.1)] text-white placeholder:text-[rgba(255,255,255,0.3)] focus-visible:border-[rgba(13,92,83,0.6)] focus-visible:ring-1 focus-visible:ring-[rgba(13,92,83,0.6)] rounded-xl"
        />
      </div>

      {/* Header Actions & Profile */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications Icon Button & Dropdown Menu */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setProfileDropdownOpen(false);
              setAlertsDropdownOpen((prev) => !prev);
              if (!alertsDropdownOpen) fetchAlertsSummary();
            }}
            title="Operational Alerts & Actions"
            className="relative text-[rgba(255,255,255,0.7)] hover:text-white hover:bg-[rgba(255,255,255,0.06)] rounded-xl"
          >
            <Bell className="h-4 w-4" />
            {totalAlerts > 0 && (
              <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full bg-[#FF5A36] text-white font-mono text-[9px] font-bold flex items-center justify-center ring-2 ring-[#070709] animate-pulse">
                {totalAlerts > 99 ? '99+' : totalAlerts}
              </span>
            )}
          </Button>

          {/* Operational Alerts Dropdown Panel */}
          {alertsDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0D1117] border border-[rgba(255,255,255,0.12)] shadow-2xl p-4 z-50 text-xs animate-in fade-in-80 duration-150 space-y-3">
              <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-2.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white flex items-center gap-1.5">
                    Operational Alerts
                  </h3>
                  {totalAlerts > 0 ? (
                    <Badge variant="sos" className="text-[10px]">
                      {totalAlerts} Pending
                    </Badge>
                  ) : (
                    <Badge variant="default" className="text-[10px]">
                      0 Pending
                    </Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={fetchAlertsSummary}
                  disabled={alertsLoading}
                  className="h-6 w-6 p-0 text-[rgba(255,255,255,0.4)] hover:text-white rounded-lg"
                >
                  <RefreshCw className={`h-3 w-3 ${alertsLoading ? 'animate-spin' : ''}`} />
                </Button>
              </div>

              {/* Alert Items List */}
              {alertItems.length === 0 ? (
                <div className="py-6 px-3 text-center space-y-2">
                  <div className="h-9 w-9 rounded-full bg-[rgba(16,185,129,0.15)] text-[#10B981] border border-[rgba(16,185,129,0.3)] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <p className="font-bold text-white text-xs">
                    You&apos;re all caught up!
                  </p>
                  <p className="text-[11px] text-[rgba(255,255,255,0.4)]">
                    No urgent KYC reviews, SOS dispatches, or payout requests requiring attention.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {alertItems.map((item) => {
                    const Icon = getAlertIcon(item.category);
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleNavigateAlert(item.href)}
                        className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] hover:border-[rgba(13,92,83,0.5)] hover:bg-[rgba(255,255,255,0.05)] transition-all cursor-pointer group flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="p-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-[rgba(255,255,255,0.7)] group-hover:text-white shrink-0 mt-0.5">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-white group-hover:text-[#1A7A6F] transition-colors flex items-center gap-1.5">
                              <span>{item.title}</span>
                              <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#1A7A6F]" />
                            </div>
                            <p className="text-[11px] text-[rgba(255,255,255,0.4)] mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <Badge variant={getCategoryBadgeVariant(item.category)} className="text-[10px] shrink-0 font-mono">
                          {item.count}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-5 w-[1px] bg-[rgba(255,255,255,0.08)] mx-1" />

        {/* Admin User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setAlertsDropdownOpen(false);
              setProfileDropdownOpen((prev) => !prev);
            }}
            className="flex items-center gap-2.5 py-1.5 px-2 rounded-xl hover:bg-[rgba(255,255,255,0.06)] transition-colors text-left"
          >
            <div className="h-8 w-8 rounded-full bg-[rgba(13,92,83,0.25)] text-[#1A7A6F] flex items-center justify-center font-bold text-xs border border-[rgba(13,92,83,0.4)]">
              {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />}
            </div>
            <div className="hidden sm:block text-xs">
              <p className="font-bold text-white leading-tight">
                {user?.name || 'KnockMedic Admin'}
              </p>
              <p className="text-[10px] text-[rgba(255,255,255,0.4)] font-medium">
                {user?.email || 'admin@knockmedic.com'}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[rgba(255,255,255,0.4)]" />
          </button>

          {/* User Profile Dropdown Menu */}
          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0D1117] border border-[rgba(255,255,255,0.12)] shadow-xl py-1.5 z-50 text-xs animate-in fade-in-80 duration-150">
              <div className="px-3 py-2 border-b border-[rgba(255,255,255,0.08)] sm:hidden">
                <p className="font-bold text-white">{user?.name}</p>
                <p className="text-[rgba(255,255,255,0.4)] truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-[#FF5A36] hover:bg-[rgba(255,90,54,0.15)] transition-colors text-left font-semibold rounded-lg"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

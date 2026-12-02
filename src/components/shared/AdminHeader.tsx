'use client';

import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Search,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Wallet,
  CalendarCheck,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Menu,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminApi, AdminAlertItem } from '@/lib/api/admin';
import { navItems, salesNavItems } from './AdminSidebar';

export function AdminHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [alertsDropdownOpen, setAlertsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [totalAlerts, setTotalAlerts] = useState(0);
  const [alertItems, setAlertItems] = useState<AdminAlertItem[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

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
    let active = true;
    adminApi
      .getAlertsSummary()
      .then((data) => {
        if (!active) return;
        setTotalAlerts(data.totalPendingAlerts || 0);
        setAlertItems(data.items || []);
      })
      .catch((err) => {
        console.error('Failed to fetch admin alerts summary:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allModules = useMemo(() => [...navItems, ...salesNavItems], []);
  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allModules.slice(0, 6);
    return allModules.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
    );
  }, [allModules, searchQuery]);

  const handleNavigateAlert = (href: string) => {
    setAlertsDropdownOpen(false);
    router.push(href);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredModules.length > 0) {
      setSearchFocused(false);
      router.push(filteredModules[0].href);
    }
  };

  const getAlertIcon = (category: string) => {
    switch (category) {
      case 'emergency':
        return AlertTriangle;
      case 'verification':
        return ShieldAlert;
      case 'finance':
        return Wallet;
      case 'compliance':
        return CalendarCheck;
      default:
        return Bell;
    }
  };

  const getCategoryBadgeVariant = (category: string) => {
    switch (category) {
      case 'emergency':
        return 'sos' as const;
      case 'verification':
        return 'warning' as const;
      case 'finance':
        return 'payouts' as const;
      default:
        return 'info' as const;
    }
  };

  return (
    <header className="h-16 border-b border-slate-200/80 dark:border-white/8 bg-white/85 dark:bg-[#0B1012]/90 backdrop-blur-xl sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-3 select-none">
      {/* Left: Mobile Drawer Button & Quick Command Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('km-toggle-mobile-nav'))}
          aria-label="Open navigation menu"
          className="lg:hidden h-9 w-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 shrink-0 cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div ref={searchBoxRef} className="relative flex-1">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Jump to Cashfree events, verification, enquiries..."
              className="pl-10 pr-4 h-9.5 text-xs bg-slate-50/90 dark:bg-white/[0.04] border-slate-200/90 dark:border-white/10 rounded-xl focus:bg-white dark:focus:bg-white/[0.08]"
            />
          </form>

          {searchFocused && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white/98 dark:bg-[#0F171A] border border-slate-200/90 dark:border-white/10 shadow-2xl shadow-slate-900/10 p-2 z-50 backdrop-blur-xl">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Quick Module Jump
              </div>
              {filteredModules.length === 0 ? (
                <p className="px-3 py-3 text-xs text-slate-500">
                  No studio modules matching &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <div className="space-y-0.5 max-h-64 overflow-y-auto">
                  {filteredModules.map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <button
                        key={mod.href}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery('');
                          router.push(mod.href);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50/80 dark:hover:bg-white/[0.06] hover:text-[#0D5C53] dark:hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-slate-400" />
                          {mod.title}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Utilities */}
      <div className="flex items-center gap-2.5 shrink-0">
        <ThemeToggle />

        {/* Notification Alerts Dropdown */}
        <div className="relative">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => {
              setAlertsDropdownOpen((prev) => !prev);
              setDropdownOpen(false);
              if (!alertsDropdownOpen) fetchAlertsSummary();
            }}
            title="Operational Alerts & Actions"
            className="relative h-9 w-9 rounded-xl"
          >
            <Bell className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            {totalAlerts > 0 && (
              <span className="absolute -top-1 -right-1 h-4.5 min-w-4.5 px-1 rounded-full bg-[#FF5A36] text-white font-mono text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#0B1012]">
                {totalAlerts > 99 ? '99+' : totalAlerts}
              </span>
            )}
          </Button>

          {alertsDropdownOpen && (
            <div className="absolute right-0 mt-2.5 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-[#0F171A] border border-slate-200/90 dark:border-white/10 shadow-2xl shadow-slate-900/12 p-3 text-xs z-50">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/8 pb-2.5 mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    Operational Alerts
                  </h3>
                  {totalAlerts > 0 ? (
                    <Badge variant="sos">{totalAlerts} Pending</Badge>
                  ) : (
                    <Badge variant="live">Clear</Badge>
                  )}
                </div>
                <button
                  type="button"
                  onClick={fetchAlertsSummary}
                  disabled={alertsLoading}
                  aria-label="Refresh operational alerts"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${alertsLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {alertItems.length === 0 ? (
                <div className="py-6 px-3 text-center space-y-2">
                  <div className="h-9 w-9 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-[#0D5C53] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    All Queues Clear
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    No pending verifications, payouts, or escalations require action.
                  </p>
                </div>
              ) : (
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {alertItems.map((item) => {
                    const Icon = getAlertIcon(item.category);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigateAlert(item.href)}
                        className="w-full flex items-start justify-between gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-colors text-left group cursor-pointer"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white group-hover:text-[#0D5C53] dark:group-hover:text-emerald-300 transition-colors">
                              {item.title}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={getCategoryBadgeVariant(item.category)}
                          className="text-[10px] shrink-0 font-mono"
                        >
                          {item.count}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-white/10 hidden sm:block" />

        {/* Admin User Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setDropdownOpen((prev) => !prev);
              setAlertsDropdownOpen(false);
            }}
            className="flex items-center gap-2.5 py-1.5 px-2 rounded-xl hover:bg-slate-100/90 dark:hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
          >
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#0D5C53] to-[#10B981] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="hidden sm:block text-xs leading-tight">
              <div className="font-semibold text-slate-900 dark:text-white">
                {user?.name || 'Admin Operator'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {user?.email || 'admin@knockmedic.com'}
              </div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#0F171A] border border-slate-200/90 dark:border-white/10 shadow-2xl shadow-slate-900/12 p-1.5 text-xs z-50">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-white/8 mb-1">
                <p className="font-semibold text-slate-900 dark:text-white truncate">
                  {user?.name || 'Administrator'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user?.email || 'admin@knockmedic.com'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors text-left font-semibold rounded-xl cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

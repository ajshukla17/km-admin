'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShieldCheck,
  Calendar,
  Wallet,
  FlaskConical,
  Bell,
  MessageSquare,
  BarChart3,
  Briefcase,
  Users,
  Ticket,
  LogOut,
  X,
  GitBranch,
  Headset,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth/AuthContext';

export interface SidebarItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?:
    | 'default'
    | 'destructive'
    | 'warning'
    | 'live'
    | 'info'
    | 'payouts'
    | 'track';
}

export const navItems: SidebarItem[] = [
  {
    title: 'Dashboard Overview',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Events & Cashfree',
    href: '/events',
    icon: Ticket,
    badge: 'Cashfree',
    badgeVariant: 'live',
  },
  {
    title: 'Patient Enquiries',
    href: '/enquiries',
    icon: Headset,
    badge: 'Live',
    badgeVariant: 'live',
  },
  {
    title: 'Verification Queue',
    href: '/verification',
    icon: ShieldCheck,
    badge: 'Review',
    badgeVariant: 'warning',
  },
  {
    title: 'Appointments',
    href: '/appointments',
    icon: Calendar,
  },
  {
    title: 'Referral Tracking',
    href: '/referrals',
    icon: GitBranch,
    badge: 'Track',
    badgeVariant: 'track',
  },
  {
    title: 'Wallet & Payments',
    href: '/wallet',
    icon: Wallet,
    badge: 'Payouts',
    badgeVariant: 'payouts',
  },
  {
    title: 'Lab Catalog',
    href: '/lab-catalog',
    icon: FlaskConical,
  },
  {
    title: 'Content & Push',
    href: '/content',
    icon: Bell,
  },
  {
    title: 'Reviews Moderation',
    href: '/reviews',
    icon: MessageSquare,
  },
  {
    title: 'Analytics & Export',
    href: '/analytics',
    icon: BarChart3,
  },
];

export const salesNavItems: SidebarItem[] = [
  {
    title: 'Sales Overview',
    href: '/sales',
    icon: Briefcase,
  },
  {
    title: 'Field Partners',
    href: '/sales/partners',
    icon: Users,
    badge: 'Directory',
    badgeVariant: 'info',
  },
];

interface NavLinksProps {
  items: SidebarItem[];
  pathname: string;
  matchSubroutes?: boolean;
  onItemClick?: () => void;
}

function NavLinks({ items, pathname, matchSubroutes = false, onItemClick }: NavLinksProps) {
  return (
    <div className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (matchSubroutes && item.href !== '/sales' && pathname.startsWith(item.href)) ||
          (item.href !== '/' && !matchSubroutes && pathname.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              'group relative flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150',
              isActive
                ? 'bg-gradient-to-r from-[#0D5C53]/12 via-emerald-500/8 to-transparent text-[#0D5C53] dark:text-emerald-300 font-semibold border border-[#0D5C53]/18 dark:border-emerald-500/25 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white border border-transparent'
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-[#0D5C53] to-[#10B981]"
              />
            )}
            <span className="flex items-center gap-2.5 min-w-0">
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg transition-colors shrink-0',
                  isActive
                    ? 'bg-white dark:bg-emerald-500/15 text-[#0D5C53] dark:text-emerald-300 shadow-xs'
                    : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="truncate">{item.title}</span>
            </span>
            {item.badge ? (
              <Badge
                variant={item.badgeVariant || 'default'}
                showDot={item.badgeVariant === 'live'}
                className="text-[10px] px-2 py-0.5 shrink-0"
              >
                {item.badge}
              </Badge>
            ) : (
              isActive && <ChevronRight className="h-3.5 w-3.5 text-[#0D5C53]/70 shrink-0" />
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [logoError, setLogoError] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleOpenDrawer = () => setMobileOpen((prev) => !prev);
    window.addEventListener('km-toggle-mobile-nav', handleOpenDrawer);
    return () => window.removeEventListener('km-toggle-mobile-nav', handleOpenDrawer);
  }, []);

  const renderSidebarBody = (onItemClick?: () => void) => (
    <>
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-slate-200/80 dark:border-white/8 flex items-center justify-between gap-2 shrink-0">
        <Link
          href="/"
          onClick={onItemClick}
          className="flex items-center gap-2.5 min-w-0 focus:outline-none"
        >
          {!logoError ? (
            <Image
              src="/knockmedic_logo.png"
              alt="KnockMedic"
              width={138}
              height={34}
              priority
              onError={() => setLogoError(true)}
              className="h-8 w-auto object-contain dark:brightness-110"
            />
          ) : (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#0D5C53] to-[#10B981] text-white font-bold flex items-center justify-center text-sm">
                K
              </div>
              <span className="font-bold text-slate-900 dark:text-white tracking-tight">
                KnockMedic
              </span>
            </div>
          )}
        </Link>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-[10px] font-bold uppercase tracking-wider text-[#0D5C53] dark:text-emerald-300">
            Studio
          </span>
          {onItemClick && (
            <button
              type="button"
              onClick={onItemClick}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Operational Modules
          </p>
          <NavLinks items={navItems} pathname={pathname} onItemClick={onItemClick} />
        </div>

        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Sales &amp; Field Ops
          </p>
          <NavLinks
            items={salesNavItems}
            pathname={pathname}
            matchSubroutes
            onItemClick={onItemClick}
          />
        </div>
      </div>

      {/* Footer Status & Admin Session Card */}
      <div className="p-3 border-t border-slate-200/80 dark:border-white/8 space-y-2.5 bg-slate-50/70 dark:bg-white/[0.02] shrink-0">
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8 shadow-xs">
          <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Network
          </span>
          <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            v2.4
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#0D5C53] to-[#10B981] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {user?.name || 'KnockMedic Admin'}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {user?.email || 'admin@knockmedic.com'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logout()}
            title="Sign out"
            aria-label="Sign out of Admin Studio"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Permanent Glass Rail */}
      <aside className="hidden lg:flex w-[264px] shrink-0 border-r border-slate-200/85 dark:border-white/10 bg-white/92 dark:bg-[#0B1012]/95 backdrop-blur-xl flex-col h-screen sticky top-0 z-30 select-none shadow-[4px_0_24px_-16px_rgba(15,23,42,0.08)]">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[276px] max-w-[85vw] bg-white dark:bg-[#0B1012] border-r border-slate-200 dark:border-white/10 flex flex-col h-full shadow-2xl">
            {renderSidebarBody(() => setMobileOpen(false))}
          </aside>
        </div>
      )}
    </>
  );
}

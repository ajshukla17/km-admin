'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserCheck,
  Siren,
  CalendarCheck,
  GitPullRequest,
  Wallet,
  TestTube2,
  BellRing,
  MessageSquareWarning,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface SidebarItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?: 'default' | 'destructive' | 'warning';
}

const navItems: SidebarItem[] = [
  {
    title: 'Dashboard Overview',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Verification Queue',
    href: '/verification',
    icon: UserCheck,
    badge: 'Review',
    badgeVariant: 'warning',
  },
  {
    title: 'SOS / Dispatch Monitor',
    href: '/sos',
    icon: Siren,
    badge: 'Live',
    badgeVariant: 'destructive',
  },
  {
    title: 'Appointments',
    href: '/appointments',
    icon: CalendarCheck,
  },
  {
    title: 'Referral Tracking',
    href: '/referrals',
    icon: GitPullRequest,
  },
  {
    title: 'Wallet & Payments',
    href: '/wallet',
    icon: Wallet,
  },
  {
    title: 'Lab Catalog',
    href: '/lab-catalog',
    icon: TestTube2,
  },
  {
    title: 'Content & Notifications',
    href: '/notifications',
    icon: BellRing,
  },
  {
    title: 'Reviews Moderation',
    href: '/reviews',
    icon: MessageSquareWarning,
  },
  {
    title: 'Analytics & Export',
    href: '/analytics',
    icon: BarChart3,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 flex-shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/90 flex flex-col h-screen sticky top-0 z-30 transition-all">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-200 dark:border-slate-800">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            KnockMedic <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">Admin</span>
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Control & Operations Panel</p>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Modules Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                isActive
                  ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    isActive
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                  )}
                />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <Badge variant={item.badgeVariant || 'default'} className="text-[10px] px-1.5 py-0">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer / System Status */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="rounded-lg p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-slate-700 dark:text-slate-300">API Connected</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">v1.0</span>
        </div>
      </div>
    </aside>
  );
}

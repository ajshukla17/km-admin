'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserCheck,
  CalendarCheck,
  GitPullRequest,
  Wallet,
  TestTube2,
  BellRing,
  MessageSquareWarning,
  BarChart3,
  LogOut,
  Activity,
  MessageSquareHeart,
  TrendingUp,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth/AuthContext';

interface SidebarItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?: 'default' | 'destructive' | 'warning' | 'live' | 'info' | 'payouts' | 'track';
}

const navItems: SidebarItem[] = [
  {
    title: 'Dashboard Overview',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Patient Enquiries',
    href: '/enquiries',
    icon: MessageSquareHeart,
    badge: 'Live',
    badgeVariant: 'live',
  },
  {
    title: 'Verification Queue',
    href: '/verification',
    icon: UserCheck,
    badge: 'Review',
    badgeVariant: 'warning',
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
    icon: TestTube2,
  },
  {
    title: 'Content & Push',
    href: '/content',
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

const salesNavItems: SidebarItem[] = [
  {
    title: 'Overview',
    href: '/sales',
    icon: TrendingUp,
  },
  {
    title: 'Partners',
    href: '/sales/partners',
    icon: Users,
    badge: 'Directory',
    badgeVariant: 'info',
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 flex-shrink-0 border-r border-[rgba(255,255,255,0.08)] bg-[#040706] flex flex-col h-screen sticky top-0 z-30 transition-all select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-[rgba(255,255,255,0.08)] bg-[#040706]">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-xl bg-[rgba(255,255,255,0.05)] p-1.5 border border-[rgba(255,255,255,0.08)] flex items-center justify-center group-hover:scale-105 transition-transform">
            <img src="/knockmedic_mark.png" alt="KnockMedic" className="h-6 w-6 object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-tight text-white">
                KnockMedic
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[rgba(13,92,83,0.25)] text-[#1A7A6F] font-bold border border-[rgba(13,92,83,0.4)] uppercase tracking-wider">
                OPS
              </span>
            </div>
            <p className="text-[10px] text-[rgba(255,255,255,0.4)] font-mono">Control Portal</p>
          </div>
        </Link>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        <div className="px-3 pb-2 text-xs font-semibold tracking-widest text-[rgba(255,255,255,0.25)] uppercase">
          OPERATIONAL MODULES
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-between px-3 py-2 text-xs font-medium transition-all relative group rounded-r-lg',
                isActive
                  ? 'text-white bg-[rgba(13,92,83,0.25)] border-l-2 border-[#0D5C53]'
                  : 'text-[rgba(255,255,255,0.45)] hover:text-[rgba(255,255,255,0.75)] hover:bg-[rgba(255,255,255,0.05)] border-l-2 border-transparent'
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    isActive
                      ? 'text-white'
                      : 'text-[rgba(255,255,255,0.45)] group-hover:text-[rgba(255,255,255,0.75)]'
                  )}
                />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <Badge variant={item.badgeVariant || 'default'} showDot={item.badgeVariant === 'live'} className="text-[10px] px-2 py-0.5">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}

        {/* Sales & Field Operations Section */}
        <div className="pt-4 px-3 pb-2 text-xs font-semibold tracking-widest text-[rgba(255,255,255,0.25)] uppercase">
          SALES & FIELD OPS
        </div>
        {salesNavItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/sales' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-between px-3 py-2 text-xs font-medium transition-all relative group rounded-r-lg',
                isActive
                  ? 'text-white bg-[rgba(13,92,83,0.25)] border-l-2 border-[#0D5C53]'
                  : 'text-[rgba(255,255,255,0.45)] hover:text-[rgba(255,255,255,0.75)] hover:bg-[rgba(255,255,255,0.05)] border-l-2 border-transparent'
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    isActive
                      ? 'text-white'
                      : 'text-[rgba(255,255,255,0.45)] group-hover:text-[rgba(255,255,255,0.75)]'
                  )}
                />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <Badge variant={item.badgeVariant || 'default'} showDot={item.badgeVariant === 'live'} className="text-[10px] px-2 py-0.5">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer System Telemetry & Admin Profile */}
      <div className="p-3 border-t border-[rgba(255,255,255,0.08)] space-y-2 bg-[#040706]">
        <div className="rounded-xl p-2.5 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-[#10B981] animate-pulse" />
            <span className="text-[11px] font-semibold text-white/80">Live Network</span>
          </div>
          <span className="text-[10px] text-[rgba(255,255,255,0.4)] font-mono">v1.0.4</span>
        </div>

        <div className="flex items-center justify-between pt-1 px-1">
          <div className="truncate">
            <p className="text-xs font-bold text-white truncate">{user?.name || 'KnockMedic Admin'}</p>
            <p className="text-[10px] text-[rgba(255,255,255,0.4)] truncate">{user?.email || 'admin@knockmedic.com'}</p>
          </div>
          <button
            onClick={() => logout()}
            title="Sign Out of Admin Portal"
            className="p-1.5 rounded-lg text-[rgba(255,255,255,0.45)] hover:text-[#FF5A36] hover:bg-[rgba(255,90,54,0.15)] transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

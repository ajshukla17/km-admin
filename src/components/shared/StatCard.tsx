'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type StatCardType =
  | 'sos'
  | 'emerald'
  | 'amber'
  | 'info'
  | 'brand'
  | 'purple'
  | 'cyan'
  | 'users'
  | 'blue'
  | 'success'
  | 'revenue';

const ALIAS_MAP: Partial<Record<StatCardType, 'sos' | 'emerald' | 'amber' | 'info' | 'brand' | 'purple' | 'cyan'>> = {
  users: 'info',
  blue: 'info',
  success: 'emerald',
  revenue: 'brand',
};

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  trend?: {
    value: string;
    positive?: boolean;
  };
  glowColor?: StatCardType;
  type?: StatCardType;
  className?: string;
}

const STYLE_MAP: Record<
  'sos' | 'emerald' | 'amber' | 'info' | 'brand' | 'purple' | 'cyan',
  {
    topBar: string;
    iconBox: string;
    glowBg: string;
    badgeVariant: 'sos' | 'live' | 'warning' | 'info' | 'finance';
  }
> = {
  sos: {
    topBar: 'from-orange-500 via-[#FF5A36] to-rose-500',
    iconBox:
      'bg-orange-50 dark:bg-orange-500/15 text-[#FF5A36] border-orange-200/80 dark:border-orange-500/25',
    glowBg: 'bg-orange-400/15',
    badgeVariant: 'sos',
  },
  emerald: {
    topBar: 'from-[#0D5C53] via-[#10B981] to-teal-400',
    iconBox:
      'bg-emerald-50 dark:bg-emerald-500/15 text-[#0D5C53] dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-500/25',
    glowBg: 'bg-emerald-400/15',
    badgeVariant: 'live',
  },
  brand: {
    topBar: 'from-[#0D5C53] via-teal-500 to-cyan-500',
    iconBox:
      'bg-teal-50 dark:bg-teal-500/15 text-[#0D5C53] dark:text-teal-300 border-teal-200/80 dark:border-teal-500/25',
    glowBg: 'bg-teal-400/15',
    badgeVariant: 'finance',
  },
  amber: {
    topBar: 'from-amber-400 via-amber-500 to-orange-400',
    iconBox:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25',
    glowBg: 'bg-amber-400/15',
    badgeVariant: 'warning',
  },
  info: {
    topBar: 'from-sky-500 via-cyan-500 to-blue-500',
    iconBox:
      'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/25',
    glowBg: 'bg-sky-400/15',
    badgeVariant: 'info',
  },
  cyan: {
    topBar: 'from-cyan-500 via-sky-500 to-emerald-400',
    iconBox:
      'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200/80 dark:border-cyan-500/25',
    glowBg: 'bg-cyan-400/15',
    badgeVariant: 'info',
  },
  purple: {
    topBar: 'from-indigo-500 via-violet-500 to-sky-400',
    iconBox:
      'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/25',
    glowBg: 'bg-indigo-400/15',
    badgeVariant: 'info',
  },
};

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  glowColor = 'emerald',
  type,
  className,
}: StatCardProps) {
  const rawType = (type || glowColor) as StatCardType;
  const canonicalType = ALIAS_MAP[rawType] ?? (rawType as keyof typeof STYLE_MAP);
  const styles = STYLE_MAP[canonicalType] || STYLE_MAP.emerald;

  return (
    <Card
      className={cn(
        'group relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(13,92,83,0.16)] hover:border-emerald-500/30',
        className
      )}
    >
      {/* Top specular accent filament */}
      <div className={cn('absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r opacity-75 group-hover:opacity-100 transition-opacity', styles.topBar)} />

      {/* Subtle corner atmospheric glow */}
      <div
        aria-hidden="true"
        className={cn('pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full blur-2xl opacity-60 group-hover:opacity-90 transition-opacity', styles.glowBg)}
      />

      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <div
          className={cn(
            'h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105',
            styles.iconBox
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="relative mt-3 flex items-baseline justify-between gap-2">
        <p className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
          {value}
        </p>
        {trend?.value && (
          <Badge variant={styles.badgeVariant} className="shrink-0">
            {trend.value}
          </Badge>
        )}
      </div>

      {description && (
        <p className="relative mt-2 text-xs text-slate-500 dark:text-slate-400 leading-snug">
          {description}
        </p>
      )}
    </Card>
  );
}

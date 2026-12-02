import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors select-none',
  {
    variants: {
      variant: {
        default:
          'border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200',
        live:
          'border-emerald-500/25 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        active:
          'border-emerald-500/25 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        warning:
          'border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
        pending:
          'border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
        review:
          'border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
        destructive:
          'border-rose-500/25 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300',
        error:
          'border-rose-500/25 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300',
        sos:
          'border-orange-500/30 bg-orange-50 dark:bg-orange-500/15 text-[#E54826] dark:text-orange-300',
        critical:
          'border-rose-500/30 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300',
        info:
          'border-sky-500/25 bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
        secondary:
          'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300',
        track:
          'border-indigo-500/25 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
        data:
          'border-cyan-500/25 bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
        finance:
          'border-teal-500/25 bg-teal-50 dark:bg-teal-500/15 text-[#0D5C53] dark:text-teal-300',
        payouts:
          'border-teal-500/25 bg-teal-50 dark:bg-teal-500/15 text-[#0D5C53] dark:text-teal-300',
        outline:
          'border-slate-300 dark:border-white/15 bg-transparent text-slate-700 dark:text-slate-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  showDot?: boolean;
}

function getDotColor(variant: BadgeProps['variant']) {
  switch (variant) {
    case 'live':
    case 'active':
      return 'bg-emerald-500 animate-pulse';
    case 'sos':
    case 'critical':
    case 'destructive':
    case 'error':
      return 'bg-rose-500 animate-pulse';
    case 'warning':
    case 'pending':
    case 'review':
      return 'bg-amber-500';
    case 'info':
    case 'track':
    case 'data':
      return 'bg-sky-500';
    case 'finance':
    case 'payouts':
      return 'bg-teal-600 dark:bg-teal-400';
    default:
      return null;
  }
}

function Badge({ className, variant = 'default', showDot = false, children, ...props }: BadgeProps) {
  const dotClass = showDot ? getDotColor(variant) : null;
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {dotClass && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotClass)} />}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };

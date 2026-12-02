import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'bg-[rgba(16,185,129,0.15)] text-[#10B981] border-[rgba(16,185,129,0.3)]',
        live:
          'bg-[rgba(16,185,129,0.15)] text-[#10B981] border-[rgba(16,185,129,0.3)] font-semibold',
        active:
          'bg-[rgba(16,185,129,0.15)] text-[#10B981] border-[rgba(16,185,129,0.3)]',
        warning:
          'bg-[rgba(245,158,11,0.15)] text-[#F59E0B] border-[rgba(245,158,11,0.3)]',
        pending:
          'bg-[rgba(245,158,11,0.15)] text-[#F59E0B] border-[rgba(245,158,11,0.3)]',
        review:
          'bg-[rgba(245,158,11,0.15)] text-[#F59E0B] border-[rgba(245,158,11,0.3)]',
        destructive:
          'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border-[rgba(255,90,54,0.3)]',
        error:
          'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border-[rgba(255,90,54,0.3)]',
        sos:
          'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border-[rgba(255,90,54,0.3)]',
        critical:
          'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border-[rgba(255,90,54,0.3)]',
        info:
          'bg-[rgba(15,119,255,0.15)] text-[#0F77FF] border-[rgba(15,119,255,0.3)]',
        secondary:
          'bg-[rgba(15,119,255,0.15)] text-[#0F77FF] border-[rgba(15,119,255,0.3)]',
        track:
          'bg-[rgba(15,119,255,0.15)] text-[#0F77FF] border-[rgba(15,119,255,0.3)]',
        data:
          'bg-[rgba(15,119,255,0.15)] text-[#0F77FF] border-[rgba(15,119,255,0.3)]',
        finance:
          'bg-[rgba(13,92,83,0.15)] text-[#1A7A6F] border-[rgba(13,92,83,0.3)]',
        payouts:
          'bg-[rgba(13,92,83,0.15)] text-[#1A7A6F] border-[rgba(13,92,83,0.3)]',
        outline:
          'bg-transparent text-[rgba(255,255,255,0.7)] border-[rgba(255,255,255,0.12)]',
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

function Badge({ className, variant = 'default', showDot = true, children, ...props }: BadgeProps) {
  const getDotClass = () => {
    switch (variant) {
      case 'live':
        return 'bg-[#10B981] animate-live-pulse';
      case 'default':
      case 'active':
        return 'bg-[#10B981]';
      case 'destructive':
      case 'error':
      case 'sos':
      case 'critical':
        return 'bg-[#FF5A36]';
      case 'warning':
      case 'pending':
      case 'review':
        return 'bg-[#F59E0B]';
      case 'info':
      case 'secondary':
      case 'track':
      case 'data':
        return 'bg-[#0F77FF]';
      case 'finance':
      case 'payouts':
        return 'bg-[#1A7A6F]';
      default:
        return 'bg-[rgba(255,255,255,0.4)]';
    }
  };

  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {showDot && (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', getDotClass())} />
      )}
      <span>{children}</span>
    </div>
  );
}

export { Badge, badgeVariants };

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type StatCardType =
  | 'sos'
  | 'emergency'
  | 'critical'
  | 'rose'
  | 'appointments'
  | 'calendar'
  | 'verification'
  | 'pending'
  | 'amber'
  | 'users'
  | 'signups'
  | 'people'
  | 'blue'
  | 'success'
  | 'completed'
  | 'paid'
  | 'live'
  | 'emerald'
  | 'revenue'
  | 'money'
  | 'wallet';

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
  const selectedType = (type || glowColor) as StatCardType;

  const getTypeStyles = (t: StatCardType) => {
    switch (t) {
      case 'sos':
      case 'emergency':
      case 'critical':
      case 'rose':
        return {
          iconBox: 'bg-[rgba(255,90,54,0.15)] text-[#FF5A36]',
          badge: 'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border-[rgba(255,90,54,0.3)]',
        };
      case 'appointments':
      case 'calendar':
        return {
          iconBox: 'bg-[rgba(13,92,83,0.2)] text-[#1A7A6F]',
          badge: 'bg-[rgba(13,92,83,0.15)] text-[#1A7A6F] border-[rgba(13,92,83,0.3)]',
        };
      case 'verification':
      case 'pending':
      case 'amber':
        return {
          iconBox: 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B]',
          badge: 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B] border-[rgba(245,158,11,0.3)]',
        };
      case 'users':
      case 'signups':
      case 'people':
      case 'blue':
        return {
          iconBox: 'bg-[rgba(15,119,255,0.15)] text-[#0F77FF]',
          badge: 'bg-[rgba(15,119,255,0.15)] text-[#0F77FF] border-[rgba(15,119,255,0.3)]',
        };
      case 'revenue':
      case 'money':
      case 'wallet':
        return {
          iconBox: 'bg-[rgba(13,92,83,0.2)] text-[#0D5C53]',
          badge: 'bg-[rgba(13,92,83,0.15)] text-[#1A7A6F] border-[rgba(13,92,83,0.3)]',
        };
      case 'success':
      case 'completed':
      case 'paid':
      case 'live':
      case 'emerald':
      default:
        return {
          iconBox: 'bg-[rgba(16,185,129,0.15)] text-[#10B981]',
          badge: 'bg-[rgba(16,185,129,0.15)] text-[#10B981] border-[rgba(16,185,129,0.3)]',
        };
    }
  };

  const styles = getTypeStyles(selectedType);

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all duration-200 rounded-[14px] bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] group',
        className
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium uppercase tracking-wider text-[rgba(255,255,255,0.5)]">
            {title}
          </p>
          <div
            className={cn(
              'w-10 h-10 min-w-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105',
              styles.iconBox
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-3xl font-bold tracking-tight text-white font-mono tabular-nums">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </span>
          {trend && (
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium border',
                styles.badge
              )}
            >
              {trend.value}
            </span>
          )}
        </div>

        {description && (
          <p className="mt-2 text-xs text-[rgba(255,255,255,0.4)] font-normal truncate">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

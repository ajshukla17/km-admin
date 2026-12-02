import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon = ShieldAlert,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center rounded-xl border border-dashed border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] my-2">
      <div className="h-10 w-10 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] flex items-center justify-center text-[rgba(255,255,255,0.4)] mb-3">
        <Icon className="h-5 w-5 text-[#10B981]" />
      </div>
      <h3 className="font-bold text-sm text-white">
        {title}
      </h3>
      <p className="text-xs text-[rgba(255,255,255,0.5)] mt-1 max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-4 text-xs h-8 font-medium px-4" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

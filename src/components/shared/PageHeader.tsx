import React from 'react';
import { Activity } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, description, action }: PageHeaderProps) {
  const subText = subtitle || description;
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[rgba(255,255,255,0.08)]">
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] font-bold tracking-wider text-[#1A7A6F] bg-[rgba(13,92,83,0.25)] px-2.5 py-0.5 rounded-full border border-[rgba(13,92,83,0.4)] uppercase flex items-center gap-1">
            <Activity className="h-3 w-3" /> KnockMedic Ops
          </span>
          <span className="text-[10px] text-[rgba(255,255,255,0.2)]">/</span>
          <span className="text-[10px] font-semibold text-[rgba(255,255,255,0.4)] uppercase tracking-wider">
            {title.split(' ')[0]}
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white">
          {title}
        </h1>

        {subText && (
          <p className="text-xs sm:text-sm text-[rgba(255,255,255,0.5)] mt-1 max-w-2xl font-normal">
            {subText}
          </p>
        )}
      </div>

      {action && <div className="flex items-center gap-2.5 shrink-0">{action}</div>}
    </div>
  );
}

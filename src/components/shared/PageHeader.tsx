'use client';

import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, description, action }: PageHeaderProps) {
  const subText = subtitle || description;

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-white/8">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[#0D5C53] dark:text-emerald-400 text-[10px] font-bold uppercase tracking-[0.14em]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          KnockMedic Command
        </div>
        <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          {title}
        </h1>
        {subText && (
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            {subText}
          </p>
        )}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{action}</div>}
    </div>
  );
}

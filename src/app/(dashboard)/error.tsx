'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Dashboard runtime error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-white/95 dark:bg-[#0F171A] border border-slate-200 dark:border-white/10 p-7 text-center shadow-xl shadow-slate-900/5 space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7 text-rose-600 dark:text-rose-400" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Panel View Interrupted
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {error?.message || 'An unexpected interface error interrupted this module.'}
          </p>
        </div>
        <Button
          onClick={() => reset()}
          className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0D5C53] to-[#10B981] hover:from-[#0A4A42] hover:to-[#059669] text-white font-semibold shadow-md shadow-emerald-900/15"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Reload Module
        </Button>
      </div>
    </div>
  );
}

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
    console.error('Dashboard Error Boundary captured:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center my-12 rounded-2xl border border-[rgba(255,90,54,0.25)] bg-[rgba(255,90,54,0.05)]">
      <div className="h-12 w-12 rounded-full bg-[rgba(255,90,54,0.15)] text-[#FF5A36] flex items-center justify-center mb-4">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-bold text-white">
        Something went wrong on this view
      </h2>
      <p className="text-xs text-white/60 mt-2 max-w-md">
        {error.message || 'An unexpected error occurred while loading dashboard data.'}
      </p>
      <Button
        onClick={() => reset()}
        className="mt-6 text-xs bg-[#FF5A36] hover:bg-[#FF5A36]/80 text-white"
        size="sm"
      >
        <RefreshCw className="h-3.5 w-3.5 mr-2" /> Retry Loading
      </Button>
    </div>
  );
}

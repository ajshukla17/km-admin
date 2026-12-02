'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/AuthContext';
import { AdminSidebar } from '@/components/shared/AdminSidebar';
import { AdminHeader } from '@/components/shared/AdminHeader';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F4F7FA] dark:bg-[#070B0D] studio-grid-bg text-slate-900 dark:text-white">
        <div className="flex flex-col items-center gap-4 px-8 py-6 rounded-2xl bg-white/90 dark:bg-[#0F171A]/90 border border-slate-200/80 dark:border-white/10 shadow-xl shadow-emerald-950/5 backdrop-blur-xl">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#0D5C53] dark:text-emerald-400" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Initializing Command Studio
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verifying admin security session...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] dark:bg-[#070B0D] studio-grid-bg text-slate-900 dark:text-slate-50 antialiased">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 relative">
        <AdminHeader />
        <main className="flex-1 p-5 sm:p-6 md:p-8 max-w-[1620px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Activity,
  CreditCard,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/shared/ThemeToggle';

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginWithEmail, isAuthenticated, isLoading, error: authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  const handlePasswordKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Please enter both your admin email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithEmail(email.trim(), password);
      router.push('/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials.';
      setLocalError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = localError || authError;
  const isBusy = isSubmitting || isLoading;

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 pt-16 pb-10 sm:py-10 bg-[#F4F7FA] dark:bg-[#070B0D] studio-grid-bg overflow-x-clip">
      {/* Ambient Futuristic Soft Studio Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full bg-emerald-400/15 dark:bg-emerald-500/12 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-[440px] h-[440px] rounded-full bg-sky-400/15 dark:bg-sky-500/10 blur-[110px]"
      />

      {/* Top right theme utility */}
      <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 shadow-xs backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-600 dark:text-slate-300">
            Command Mesh Online
          </span>
        </div>
        <ThemeToggle />
      </div>

      {/* Main Architectural Split / Elevated Container */}
      <div className="relative z-10 w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white/85 dark:bg-[#0E1518]/90 backdrop-blur-2xl border border-slate-200/85 dark:border-white/10 shadow-[0_24px_64px_-18px_rgba(13,92,83,0.14)]">
        {/* Left Futuristic Command Context Panel */}
        <div className="lg:col-span-5 relative p-8 sm:p-10 flex flex-col justify-between bg-gradient-to-br from-[#EAF6F3] via-[#F2F9FA] to-[#E6F2FA] dark:from-[#0C1D1B] dark:via-[#0D1719] dark:to-[#0C1520] border-b lg:border-b-0 lg:border-r border-slate-200/75 dark:border-white/10">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3">
              {!logoError ? (
                <Image
                  src="/knockmedic_logo.png"
                  alt="KnockMedic"
                  width={184}
                  height={44}
                  priority
                  onError={() => setLogoError(true)}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0D5C53] to-[#10B981] flex items-center justify-center text-white font-bold">
                    K
                  </div>
                  <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    KnockMedic
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/10 border border-emerald-600/20 text-[#0D5C53] dark:text-emerald-300 text-[11px] font-bold uppercase tracking-wider shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                Operations Studio
              </div>
              <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Unified Clinical & Cashfree Command
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Orchestrate live ambulance SOS dispatches, hospital & doctor verifications, and real-time Cashfree event payments from one luminous workspace.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                {
                  icon: Activity,
                  title: 'Real-Time Socket Telemetry',
                  desc: 'Sub-second emergency queue & provider status updates',
                  tint: 'text-[#0D5C53] bg-emerald-500/12 border-emerald-500/20',
                },
                {
                  icon: CreditCard,
                  title: 'Live Cashfree Event Ledger',
                  desc: 'Verified registration payments, sync & reconciliation',
                  tint: 'text-sky-700 dark:text-sky-300 bg-sky-500/12 border-sky-500/20',
                },
                {
                  icon: ShieldCheck,
                  title: 'Role-Gated JWT Architecture',
                  desc: 'Audit-logged administrative privileges & controls',
                  tint: 'text-emerald-700 dark:text-emerald-300 bg-teal-500/12 border-teal-500/20',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 p-3 rounded-2xl bg-white/70 dark:bg-white/[0.04] border border-white dark:border-white/5 shadow-xs"
                  >
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.tint}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-300/50 dark:border-white/10 flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Encrypted TLS Tunnel
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400">ARCH v2.4</span>
          </div>
        </div>

        {/* Right Authentication Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-center bg-white/95 dark:bg-[#0D1316]/95 relative">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D5C53] dark:text-emerald-400">
                Administrator Sign In
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                Access Control Panel
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Enter your authorized KnockMedic administrator credentials.
              </p>
            </div>

            {displayError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span className="leading-relaxed">{displayError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@knockmedic.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    disabled={isBusy}
                    className="pl-10 h-11 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-white/[0.07] focus:border-[#0D5C53] focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Password
                  </label>
                  {capsLockOn && (
                    <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-full">
                      Caps Lock is ON
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter administrator password"
                    value={password}
                    onKeyUp={handlePasswordKeyEvent}
                    onKeyDown={handlePasswordKeyEvent}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    disabled={isBusy}
                    className="pl-10 pr-11 h-11 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-white/[0.07] focus:border-[#0D5C53] focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isBusy}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0D5C53] via-[#0F766E] to-[#10B981] hover:from-[#0A4A42] hover:to-[#059669] text-white font-semibold shadow-lg shadow-emerald-900/15 transition-all cursor-pointer disabled:opacity-60"
              >
                {isBusy ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Authenticating Session...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Enter Command Studio
                    <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Restricted to verified system administrators</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                JWT • ROLE:ADMIN
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

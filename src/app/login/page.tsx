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
  Radio,
  Cpu,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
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
    <div className="min-h-[100dvh] relative flex flex-col items-center justify-center px-4 pt-20 pb-10 sm:py-12 bg-gradient-to-br from-[#F2F8F6] via-[#F5F9FC] to-[#ECF4FA] dark:from-[#060A0C] dark:via-[#081012] dark:to-[#070B10] studio-grid-bg overflow-x-clip">
      {/* Ambient Atmospheric Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-14%] left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-gradient-to-r from-emerald-300/25 via-teal-200/20 to-sky-300/25 dark:from-emerald-500/12 dark:to-sky-500/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-16%] right-[12%] w-[460px] h-[460px] rounded-full bg-sky-300/20 dark:bg-emerald-500/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-10%] left-[10%] w-[380px] h-[380px] rounded-full bg-emerald-300/15 dark:bg-cyan-500/10 blur-[120px]"
      />

      {/* Precision Orbital Radar Geometry (Centered behind vault) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          className="w-[820px] h-[820px] max-w-none text-emerald-700/[0.08] dark:text-emerald-400/[0.08]"
          viewBox="0 0 800 800"
          fill="none"
        >
          <circle
            cx="400"
            cy="400"
            r="340"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <circle
            cx="400"
            cy="400"
            r="275"
            stroke="currentColor"
            strokeWidth="1"
          />
          <line x1="40" y1="400" x2="760" y2="400" stroke="currentColor" strokeWidth="0.75" />
          <line x1="400" y1="40" x2="400" y2="760" stroke="currentColor" strokeWidth="0.75" />
          <circle cx="400" cy="60" r="3" fill="#10B981" fillOpacity="0.45" />
          <circle cx="740" cy="400" r="3" fill="#0EA5E9" fillOpacity="0.45" />
          <circle cx="60" cy="400" r="3" fill="#0D5C53" fillOpacity="0.4" />
        </svg>
      </div>

      {/* Floating Detached Top HUD Island */}
      <div className="fixed sm:absolute top-4 inset-x-4 sm:top-6 sm:inset-x-8 z-20 flex items-center justify-between max-w-6xl mx-auto pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.05] ring-1 ring-slate-900/[0.06] dark:ring-white/10 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          
         
        </div>

        <div className="pointer-events-auto">
          <ThemeToggle />
        </div>
      </div>

      {/* Center Stage: Double-Bezel Machined Glass Hardware Vault */}
      <main className="relative z-10 w-full max-w-[464px]">
        {/* Architectural Corner Alignment Reticles */}
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -top-2.5 -left-2.5 w-4 h-4 border-t-2 border-l-2 border-emerald-500/35 rounded-tl-md"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -top-2.5 -right-2.5 w-4 h-4 border-t-2 border-r-2 border-sky-500/35 rounded-tr-md"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -bottom-2.5 -left-2.5 w-4 h-4 border-b-2 border-l-2 border-sky-500/35 rounded-bl-md"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -bottom-2.5 -right-2.5 w-4 h-4 border-b-2 border-r-2 border-emerald-500/35 rounded-br-md"
        />

        {/* Outer Machined Bezel Shell */}
        <div className="p-1.5 rounded-[2rem] bg-gradient-to-b from-white/95 via-emerald-50/60 to-sky-100/55 dark:from-white/[0.12] dark:via-white/[0.04] dark:to-emerald-500/[0.08] ring-1 ring-slate-900/[0.07] dark:ring-white/[0.12] shadow-[0_38px_90px_-24px_rgba(13,92,83,0.22),0_12px_32px_-12px_rgba(14,165,233,0.12)] backdrop-blur-2xl">
          {/* Inner Luminous Ceramic Core */}
          <div className="relative rounded-[calc(2rem-0.375rem)] overflow-hidden bg-white/96 dark:bg-[#0B1215]/95 shadow-[inset_0_1px_1px_rgba(255,255,255,1)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] px-7 py-8 sm:px-10 sm:py-10">
            {/* Top Optical Specular Light Beam */}
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#0D5C53] via-[#10B981] to-[#0EA5E9]"
            />

            {/* Header Lockup */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="mb-5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.02]">
                {!logoError ? (
                  <Image
                    src="/knockmedic_logo.png"
                    alt="KnockMedic"
                    width={196}
                    height={46}
                    priority
                    onError={() => setLogoError(true)}
                    className="h-10 sm:h-11 w-auto object-contain dark:brightness-110"
                  />
                ) : (
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0D5C53] to-[#10B981] flex items-center justify-center text-white font-bold">
                      K
                    </div>
                    <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      KnockMedic
                    </span>
                  </div>
                )}
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/[0.08] dark:bg-emerald-500/15 ring-1 ring-emerald-600/15 dark:ring-emerald-400/20 text-[#0D5C53] dark:text-emerald-300 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] mb-3">
                <Cpu className="w-3 h-3" />
                Operations Command Gate
              </div>

              <h1 className="text-[26px] sm:text-[29px] font-extrabold tracking-[-0.03em] text-slate-900 dark:text-white leading-tight">
                Welcome Back,{' '}
                <span className="bg-gradient-to-r from-[#0D5C53] via-[#0F766E] to-[#0284C7] dark:from-emerald-300 dark:to-sky-300 bg-clip-text text-transparent">
                  Operator
                </span>
              </h1>
              
            </div>

            {displayError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50/95 dark:bg-rose-500/10 ring-1 ring-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span className="leading-relaxed">{displayError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Email Field Well */}
              <div className="space-y-2">
                <label
                  htmlFor="admin-email"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300 pl-1"
                >
                  Administrator Email
                </label>
                <div className="relative group rounded-2xl p-[1px] bg-slate-200/80 dark:bg-white/10 focus-within:bg-gradient-to-r focus-within:from-[#0D5C53] focus-within:via-[#10B981] focus-within:to-[#0EA5E9] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-within:shadow-[0_0_0_4px_rgba(16,185,129,0.1)]">
                  <div className="relative rounded-[15px] bg-slate-50/90 group-focus-within:bg-white dark:bg-[#111A1E] dark:group-focus-within:bg-[#131F24] transition-colors">
                    <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#0D5C53] dark:group-focus-within:text-emerald-400 transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                      className="pl-11 h-12 rounded-[15px] border-0 bg-transparent shadow-none text-[14px] font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>
              </div>

              {/* Password Field Well */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 px-1">
                  <label
                    htmlFor="admin-password"
                    className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300"
                  >
                    Access Passkey
                  </label>
                  {capsLockOn && (
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 ring-1 ring-amber-500/30 px-2 py-0.5 rounded-full">
                      Caps Lock On
                    </span>
                  )}
                </div>
                <div className="relative group rounded-2xl p-[1px] bg-slate-200/80 dark:bg-white/10 focus-within:bg-gradient-to-r focus-within:from-[#0D5C53] focus-within:via-[#10B981] focus-within:to-[#0EA5E9] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-within:shadow-[0_0_0_4px_rgba(16,185,129,0.1)]">
                  <div className="relative rounded-[15px] bg-slate-50/90 group-focus-within:bg-white dark:bg-[#111A1E] dark:group-focus-within:bg-[#131F24] transition-colors">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#0D5C53] dark:group-focus-within:text-emerald-400 transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onKeyUp={handlePasswordKeyEvent}
                      onKeyDown={handlePasswordKeyEvent}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (localError) setLocalError(null);
                      }}
                      disabled={isBusy}
                      className="pl-11 pr-12 h-12 rounded-[15px] border-0 bg-transparent shadow-none text-[14px] font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Signature Kinetic Button-in-Button CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isBusy}
                  className="group relative w-full h-[54px] rounded-full p-1.5 pl-6 bg-gradient-to-r from-[#094740] via-[#0D5C53] to-[#10B981] hover:from-[#073A34] hover:via-[#0B4F47] hover:to-[#059669] text-white font-bold text-sm tracking-tight shadow-[0_18px_38px_-12px_rgba(13,92,83,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] hover:shadow-[0_22px_44px_-12px_rgba(13,92,83,0.55),inset_0_1px_0_rgba(255,255,255,0.35)] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] flex items-center justify-between cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {isBusy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Authenticating Session...
                      </>
                    ) : (
                      <span>Enter Command Studio</span>
                    )}
                  </span>

                  <span className="w-10 h-10 rounded-full bg-white/18 ring-1 ring-white/25 backdrop-blur-md flex items-center justify-center shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105 group-hover:translate-x-0.5">
                    {isBusy ? (
                      <Radio className="w-4 h-4 animate-pulse" />
                    ) : (
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    )}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Floating Telemetry Strip */}
        
      </main>
    </div>
  );
}

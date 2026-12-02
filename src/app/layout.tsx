import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { AuthProvider } from '@/lib/auth/AuthContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'KnockMedic Admin Studio — Operations & Telemetry',
  description: 'Next-generation operational control panel, Cashfree ledger, and provider verification for KnockMedic.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`${inter.className} antialiased bg-[#F4F7FA] dark:bg-[#070B0D] text-slate-900 dark:text-slate-50 selection:bg-emerald-500/20 selection:text-emerald-950 dark:selection:text-white`}
      >
        <ThemeProvider defaultTheme="light">
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

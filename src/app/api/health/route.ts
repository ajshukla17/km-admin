import { NextResponse } from 'next/server';
import { env } from '@/lib/config/env';

export async function GET() {
  let backendReachable = false;
  let backendStatus = 'disconnected';

  try {
    const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/admin/health`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      backendReachable = true;
      backendStatus = 'healthy';
    }
  } catch (err) {
    console.warn('Admin health-check backend probe failed:', err);
  }

  return NextResponse.json({
    status: 'healthy',
    app: 'knockmedic-admin',
    environment: process.env.NODE_ENV,
    backend: {
      url: env.NEXT_PUBLIC_API_URL,
      reachable: backendReachable,
      status: backendStatus,
    },
    timestamp: new Date().toISOString(),
  });
}

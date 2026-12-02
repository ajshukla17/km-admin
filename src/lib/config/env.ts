import { z } from 'zod';

const normalizeApiUrl = (val?: string) => {
  const clean = (val || 'http://localhost:5000/api/v1').trim().replace(/\/+$/, '');
  return clean.endsWith('/api/v1') ? clean : `${clean}/api/v1`;
};

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z
    .string()
    .default('http://localhost:5000/api/v1')
    .transform(normalizeApiUrl),
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional().default(''),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().optional().default(''),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional().default(''),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().optional().default(''),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional().default(''),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().optional().default(''),
});

const getEnv = () => {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });

  if (!parsed.success) {
    console.error('❌ Environment validation failed:', parsed.error.flatten().fieldErrors);
    return {
      NEXT_PUBLIC_API_URL: 'http://localhost:5000/api/v1',
      NEXT_PUBLIC_FIREBASE_API_KEY: '',
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: '',
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: '',
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: '',
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '',
      NEXT_PUBLIC_FIREBASE_APP_ID: '',
    };
  }

  return parsed.data;
};

export const env = getEnv();

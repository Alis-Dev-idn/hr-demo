import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().min(1).default('/api'),
  VITE_APP_NAME: z.string().min(1).default('HR Portal'),
});

const parsed = envSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api',
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || 'HR Portal',
});

if (!parsed.success) {
  throw new Error('Konfigurasi environment VITE_* tidak valid.');
}

export const env = parsed.data;

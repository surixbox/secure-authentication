import dotenv from 'dotenv';
import { z } from 'zod';
import type { DurationString } from '../types/auth.types.js';

dotenv.config();

const DURATION_REGEX = /^\d+[smhd]$/;

const isDurationString = (value: string): value is DurationString =>
  DURATION_REGEX.test(value);

const durationSchema = z
  .string()
  .trim()
  .refine(
    isDurationString,
    'Duration must be a positive integer followed by s, m, h, or d (e.g. 15m, 7d).'
  );

const envSchema = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    DB_URI: z
      .string()
      .trim()
      .min(1, 'DB_URI is required.')
      .refine(
        (uri) => uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'),
        'DB_URI must start with mongodb:// or mongodb+srv://.'
      ),
    JWT_ACCESS_SECRET: z
      .string()
      .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters long.'),
    JWT_REFRESH_SECRET: z
      .string()
      .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters long.'),
    GOOGLE_CLIENT_ID: z.string().trim().min(1, 'GOOGLE_CLIENT_ID is required.'),
    GOOGLE_CLIENT_SECRET: z
      .string()
      .trim()
      .min(1, 'GOOGLE_CLIENT_SECRET is required.'),
    GOOGLE_CALLBACK_URL: z.string().url().optional(),
    JWT_ACCESS_EXPIRES_IN: durationSchema.default('15m'),
    JWT_REFRESH_EXPIRES_IN: durationSchema.default('7d'),
    CLIENT_ORIGIN: z.string().trim().optional(),
  })
  .refine(
    (data) => data.JWT_ACCESS_SECRET !== data.JWT_REFRESH_SECRET,
    {
      message: 'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different.',
      path: ['JWT_REFRESH_SECRET'],
    }
  );

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${details}`);
}

export type EnvConfig = z.infer<typeof envSchema>;
export const env: EnvConfig = parsed.data;
export const isProduction = env.NODE_ENV === 'production';

export const getConfiguredOrigins = (): string[] => {
  const raw = env.CLIENT_ORIGIN ?? `http://localhost:${env.PORT}`;
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
};

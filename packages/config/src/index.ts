import { config } from 'dotenv';
import { z } from 'zod';

config({
  path: process.env.NODE_ENV === 'production' ? '.env' : '.env.local'
});

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  FRONTEND_ORIGIN: z.string().default('http://localhost:5173')
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment configuration', parsed.error.flatten());
  throw new Error('Environment validation failed');
}

export const appConfig = parsed.data;


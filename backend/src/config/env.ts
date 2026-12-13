import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().positive().default(14),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  COOKIE_SECURE: z.enum(['true','false']).default('false'),
  COOKIE_SAME_SITE: z.enum(['strict','lax','none']).default('lax'),
  ADMIN_NAME: z.string().default('StagePass Admin'),
  ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  ADMIN_PASSWORD: z.string().min(12).default('ChangeThisAdminPassword123!'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true','false']).default('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM: z.string().optional()
});
const parsed=schema.safeParse(process.env);
if(!parsed.success) throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
if(parsed.data.COOKIE_SAME_SITE==='none'&&parsed.data.COOKIE_SECURE!=='true') throw new Error('COOKIE_SECURE must be true when COOKIE_SAME_SITE=none');
if(parsed.data.NODE_ENV==='production'&&(!parsed.data.SMTP_HOST||!parsed.data.SMTP_FROM)) throw new Error('SMTP_HOST and SMTP_FROM are required in production for password reset delivery');
if(parsed.data.NODE_ENV==='production'&&parsed.data.COOKIE_SECURE!=='true') throw new Error('COOKIE_SECURE must be true in production');
if(parsed.data.NODE_ENV==='production'&&parsed.data.ADMIN_PASSWORD==='ChangeThisAdminPassword123!') throw new Error('Set a unique ADMIN_PASSWORD before production startup');
if(parsed.data.NODE_ENV==='production'&&parsed.data.CORS_ORIGIN.includes('localhost')) throw new Error('Set CORS_ORIGIN to the deployed frontend origin in production');
export const env=parsed.data;

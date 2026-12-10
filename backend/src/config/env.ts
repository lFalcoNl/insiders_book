import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(8),
  JWT_EXPIRES_IN: z.string().default('7d'),
  API_URL: z.string().default(process.env.RENDER_EXTERNAL_URL ?? 'http://localhost:4000'),
  CLIENT_URL: z
    .string()
    .default('http://localhost:5173')
    .transform((value) => value.split(',').map((origin) => origin.trim().replace(/\/+$/, ''))),
  ADMIN_EMAIL: z.string().default('admin@bookexchange.dev'),
  ADMIN_PASSWORD: z.string().min(8),
  BREVO_API_KEY: z.string().optional(),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  MAIL_FROM: z.string().default('Book Exchange <no-reply@localhost>')
});

export const env = envSchema.parse(process.env);

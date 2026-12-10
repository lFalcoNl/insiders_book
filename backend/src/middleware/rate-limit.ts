import { rateLimit } from 'express-rate-limit';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

const createLimiter = (limit: number) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many attempts. Try again in a few minutes.' }
  });

export const authLimiter = createLimiter(60);
export const emailLimiter = createLimiter(8);

import crypto from 'node:crypto';
import type { User } from '../../generated/prisma/client';
import { HttpError } from '../../lib/http-error';
import { sendMail } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import { buildVerificationEmail } from './auth.email';

const CODE_TTL_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const hashCode = (code: string) => crypto.createHash('sha256').update(code).digest('hex');

export const secondsUntilResend = (user: User) => {
  if (!user.verificationSentAt) return 0;
  const waitMs = user.verificationSentAt.getTime() + RESEND_COOLDOWN_MS - Date.now();
  return Math.max(0, Math.ceil(waitMs / 1000));
};

export const sendVerificationCode = async (user: User) => {
  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  const now = new Date();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      verificationCodeHash: hashCode(code),
      verificationExpiresAt: new Date(now.getTime() + CODE_TTL_MS),
      verificationSentAt: now,
      verificationAttempts: 0
    }
  });

  await sendMail({
    to: { email: user.email, name: user.name },
    ...buildVerificationEmail({ name: user.name, code })
  });
};

export const assertValidCode = async (user: User, code: string) => {
  const isExpired = !user.verificationExpiresAt || user.verificationExpiresAt < new Date();
  if (!user.verificationCodeHash || isExpired) {
    throw new HttpError(400, 'This code has expired. Request a new one', 'CODE_EXPIRED');
  }

  if (user.verificationAttempts >= MAX_ATTEMPTS) {
    throw new HttpError(429, 'Too many attempts. Request a new code', 'TOO_MANY_ATTEMPTS');
  }

  const expected = Buffer.from(user.verificationCodeHash, 'hex');
  const received = Buffer.from(hashCode(code), 'hex');
  if (!crypto.timingSafeEqual(expected, received)) {
    await prisma.user.update({
      where: { id: user.id },
      data: { verificationAttempts: { increment: 1 } }
    });
    throw new HttpError(400, 'Wrong code. Check the email and try again', 'CODE_INVALID');
  }
};

export const clearedVerification = {
  verificationCodeHash: null,
  verificationExpiresAt: null,
  verificationAttempts: 0
};

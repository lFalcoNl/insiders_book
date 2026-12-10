import bcrypt from 'bcrypt';
import type { User } from '../../generated/prisma/client';
import { HttpError } from '../../lib/http-error';
import { env } from '../../config/env';
import { passwordFingerprint, signResetToken, signToken, verifyResetToken } from '../../lib/jwt';
import { sendMail } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import { toPublicUser } from '../users/user.mapper';
import { buildPasswordResetEmail } from './auth.email';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
  VerifyEmailInput
} from './auth.schema';
import {
  assertValidCode,
  clearedVerification,
  secondsUntilResend,
  sendVerificationCode
} from './verification';

const PASSWORD_SALT_ROUNDS = 10;

const createSession = (user: User) => signToken({ sub: user.id, role: user.role });

export const register = async ({ name, email, password }: RegisterInput) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing?.emailVerifiedAt) {
    throw new HttpError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data: { name, passwordHash } })
    : await prisma.user.create({ data: { name, email, passwordHash } });

  if (secondsUntilResend(user) === 0) {
    await sendVerificationCode(user);
  }

  return { email: user.email, needsVerification: true };
};

export const verifyEmail = async ({ email, code }: VerifyEmailInput) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new HttpError(400, 'Wrong code. Check the email and try again', 'CODE_INVALID');
  }
  if (user.emailVerifiedAt) {
    throw new HttpError(409, 'Email is already confirmed. Log in instead', 'ALREADY_VERIFIED');
  }

  await assertValidCode(user, code);

  const verified = await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifiedAt: new Date(), ...clearedVerification }
  });

  return { token: createSession(verified), user: toPublicUser(verified) };
};

export const resendVerification = async ({ email }: ResendVerificationInput) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.emailVerifiedAt) return;

  const waitSeconds = secondsUntilResend(user);
  if (waitSeconds > 0) {
    throw new HttpError(429, `You can request a new code in ${waitSeconds} s`, 'RESEND_COOLDOWN');
  }

  await sendVerificationCode(user);
};

export const login = async ({ email, password }: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));
  if (!user || !passwordMatches) {
    throw new HttpError(401, 'Invalid email or password');
  }

  if (!user.emailVerifiedAt) {
    if (secondsUntilResend(user) === 0) {
      await sendVerificationCode(user);
    }
    throw new HttpError(403, 'Confirm your email to log in. We sent you a code', 'EMAIL_NOT_VERIFIED');
  }

  return { token: createSession(user), user: toPublicUser(user) };
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new HttpError(401, 'User no longer exists');
  }
  return toPublicUser(user);
};

export const requestPasswordReset = async ({ email }: ForgotPasswordInput) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const token = signResetToken({ sub: user.id, fingerprint: passwordFingerprint(user.passwordHash) });
  const resetUrl = `${env.CLIENT_URL[0]}/reset-password?token=${encodeURIComponent(token)}`;

  try {
    await sendMail({
      to: { email: user.email, name: user.name },
      ...buildPasswordResetEmail({ name: user.name, resetUrl })
    });
  } catch (error) {
    console.error('[auth] Password reset email failed', error);
  }
};

export const resetPassword = async ({ token, password }: ResetPasswordInput) => {
  const invalidLink = new HttpError(400, 'This reset link is invalid or has expired');

  let payload;
  try {
    payload = verifyResetToken(token);
  } catch {
    throw invalidLink;
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || passwordFingerprint(user.passwordHash) !== payload.fingerprint) {
    throw invalidLink;
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, emailVerifiedAt: user.emailVerifiedAt ?? new Date(), ...clearedVerification }
  });
};

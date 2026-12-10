import bcrypt from 'bcrypt';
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
  ResetPasswordInput
} from './auth.schema';

const PASSWORD_SALT_ROUNDS = 10;

export const register = async ({ name, email, password }: RegisterInput) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new HttpError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });

  return { token: signToken({ sub: user.id, role: user.role }), user: toPublicUser(user) };
};

export const login = async ({ email, password }: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));
  if (!user || !passwordMatches) {
    throw new HttpError(401, 'Invalid email or password');
  }

  return { token: signToken({ sub: user.id, role: user.role }), user: toPublicUser(user) };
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
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
};

import bcrypt from 'bcrypt';
import { HttpError } from '../../lib/http-error';
import { signToken } from '../../lib/jwt';
import { prisma } from '../../lib/prisma';
import { toPublicUser } from '../users/user.mapper';
import type { LoginInput, RegisterInput } from './auth.schema';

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

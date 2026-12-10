import type { RequestHandler } from 'express';
import { HttpError } from '../lib/http-error';
import { verifyToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';
import type { Role } from '../generated/prisma/client';

const readTokenUserId = (header: string | undefined): string => {
  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication required');
  }

  try {
    return verifyToken(header.slice(7)).sub;
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
};

export const authenticate: RequestHandler = async (req, _res, next) => {
  const userId = readTokenUserId(req.headers.authorization);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true }
  });
  if (!user) {
    throw new HttpError(401, 'Account no longer exists');
  }

  req.user = user;
  next();
};

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'Access denied');
    }
    next();
  };

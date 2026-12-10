import type { RequestHandler } from 'express';
import { HttpError } from '../lib/http-error';
import { verifyToken } from '../lib/jwt';
import type { Role } from '../generated/prisma/client';

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication required');
  }

  try {
    const { sub, role } = verifyToken(header.slice(7));
    req.user = { id: sub, role };
    next();
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
};

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'Access denied');
    }
    next();
  };

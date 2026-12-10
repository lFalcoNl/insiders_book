import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { Role } from '../generated/prisma/client';

export type TokenPayload = {
  sub: string;
  role: Role;
};

export const signToken = (payload: TokenPayload): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] });

export const verifyToken = (token: string): TokenPayload =>
  jwt.verify(token, env.JWT_SECRET) as unknown as TokenPayload;

const RESET_TOKEN_TTL = '1h';
const resetSecret = `${env.JWT_SECRET}:password-reset`;

export type ResetTokenPayload = {
  sub: string;
  fingerprint: string;
};

export const passwordFingerprint = (passwordHash: string): string =>
  crypto.createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);

export const signResetToken = (payload: ResetTokenPayload): string =>
  jwt.sign(payload, resetSecret, { expiresIn: RESET_TOKEN_TTL });

export const verifyResetToken = (token: string): ResetTokenPayload =>
  jwt.verify(token, resetSecret) as unknown as ResetTokenPayload;

import type { ErrorRequestHandler } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { HttpError } from '../lib/http-error';

const PRISMA_ERRORS: Record<string, { status: number; message: string }> = {
  P1001: { status: 503, message: 'The service is temporarily unavailable. Try again later.' },
  P2002: { status: 409, message: 'This record already exists' },
  P2025: { status: 404, message: 'Not found' }
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message, ...(error.code && { code: error.code }) });
    return;
  }

  if (error instanceof multer.MulterError) {
    res.status(400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : error.message });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      fields: Object.fromEntries(error.issues.map((issue) => [issue.path.join('.'), issue.message]))
    });
    return;
  }

  const isDatabaseDown = error?.meta?.driverAdapterError?.message === 'DatabaseNotReachable';
  const prismaStatus = PRISMA_ERRORS[isDatabaseDown ? 'P1001' : error?.code];
  if (prismaStatus) {
    res.status(prismaStatus.status).json({ message: prismaStatus.message });
    return;
  }

  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Request body is not valid JSON' });
    return;
  }

  if (error?.type === 'entity.too.large') {
    res.status(413).json({ message: 'Request body is too large' });
    return;
  }

  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
};

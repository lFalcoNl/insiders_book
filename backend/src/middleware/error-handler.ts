import type { ErrorRequestHandler } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { HttpError } from '../lib/http-error';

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

  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
};

import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { prisma } from './lib/prisma';
import { errorHandler } from './middleware/error-handler';
import { authLimiter } from './middleware/rate-limit';
import { authRouter } from './modules/auth/auth.routes';
import { exchangeRouter } from './modules/exchange/exchange.routes';
import { booksRouter } from './modules/books/books.routes';
import { profileRouter } from './modules/profile/profile.routes';
import { adminUsersRouter } from './modules/users/user.routes';
import { myBooksRouter } from './modules/books/my-books.routes';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: '100kb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'database unavailable' });
  }
});

app.use('/api/auth', authLimiter, authRouter);
app.use('/api', exchangeRouter);
app.use('/api/books', booksRouter);
app.use('/api/me/books', myBooksRouter);
app.use('/api/profile', profileRouter);
app.use('/api/admin/users', adminUsersRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

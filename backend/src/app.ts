import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middleware/error-handler';
import { authRouter } from './modules/auth/auth.routes';
import { exchangeRouter } from './modules/exchange/exchange.routes';
import { booksRouter } from './modules/books/books.routes';
import { profileRouter } from './modules/profile/profile.routes';
import { adminUsersRouter } from './modules/users/user.routes';
import { myBooksRouter } from './modules/books/my-books.routes';

export const app = express();

app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json());
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api', exchangeRouter);
app.use('/api/books', booksRouter);
app.use('/api/me/books', myBooksRouter);
app.use('/api/profile', profileRouter);
app.use('/api/admin/users', adminUsersRouter);

app.use(errorHandler);

import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env';
import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { UPLOADS_DIR } from '../../middleware/upload';
import type { CreateBookInput, ListBooksQuery } from './book.schema';

const UPLOADS_URL_PREFIX = `${env.API_URL}/uploads/`;

export const listUserBooks = (ownerId: string) =>
  prisma.book.findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } });

const ownerSelect = { select: { id: true, name: true } } as const;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');

const findPageOfBookIds = async (pattern: string, limit: number, offset: number) => {
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Book"
    WHERE title ILIKE ${pattern} OR author ILIKE ${pattern}
    ORDER BY LOWER(title), LOWER(author), id
    LIMIT ${limit} OFFSET ${offset}`;
  return rows.map((row) => row.id);
};

const countMatchingBooks = async (pattern: string) => {
  const [row] = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*) AS count FROM "Book"
    WHERE title ILIKE ${pattern} OR author ILIKE ${pattern}`;
  return Number(row.count);
};

export const listBooks = async ({ search, page, limit }: ListBooksQuery) => {
  const pattern = `%${escapeLike(search ?? '')}%`;

  const [ids, total] = await Promise.all([
    findPageOfBookIds(pattern, limit, (page - 1) * limit),
    countMatchingBooks(pattern)
  ]);

  const books = await prisma.book.findMany({
    where: { id: { in: ids } },
    include: { owner: ownerSelect }
  });
  const items = ids.map((id) => books.find((book) => book.id === id)!);

  return { items, total, page, pageSize: limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
};

export const getBook = async (id: string) => {
  const book = await prisma.book.findUnique({ where: { id }, include: { owner: ownerSelect } });
  if (!book) {
    throw new HttpError(404, 'Book not found');
  }
  return book;
};

export const createBook = (ownerId: string, input: CreateBookInput, uploadedFile?: string) =>
  prisma.book.create({
    data: {
      ownerId,
      title: input.title,
      author: input.author,
      imageUrl: uploadedFile ? `${UPLOADS_URL_PREFIX}${uploadedFile}` : input.imageUrl
    }
  });

const removeUploadedImage = async (imageUrl: string | null) => {
  if (!imageUrl?.startsWith(UPLOADS_URL_PREFIX)) return;
  const fileName = path.basename(imageUrl);
  await fs.rm(path.join(UPLOADS_DIR, fileName), { force: true });
};

export const deleteBook = async (bookId: string, userId: string, isAdmin: boolean) => {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) {
    throw new HttpError(404, 'Book not found');
  }
  if (book.ownerId !== userId && !isAdmin) {
    throw new HttpError(403, 'You can only delete your own books');
  }

  await prisma.book.delete({ where: { id: bookId } });
  await removeUploadedImage(book.imageUrl);
};

import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env';
import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { UPLOADS_DIR } from '../../middleware/upload';
import type { CreateBookInput } from './book.schema';

const UPLOADS_URL_PREFIX = `${env.API_URL}/uploads/`;

export const listUserBooks = (ownerId: string) =>
  prisma.book.findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } });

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

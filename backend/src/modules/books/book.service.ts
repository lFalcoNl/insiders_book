import { Prisma } from '../../generated/prisma/client';
import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { removeImage, saveImage, type UploadedImage } from '../../lib/images';
import type { BookSort, CreateBookInput, ListBooksQuery } from './book.schema';

export const listUserBooks = (ownerId: string) =>
  prisma.book.findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } });

const ownerSelect = { select: { id: true, name: true } } as const;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');

const ORDER_BY: Record<BookSort, Prisma.Sql> = {
  title: Prisma.sql`LOWER(title), LOWER(author), id`,
  'title-desc': Prisma.sql`LOWER(title) DESC, LOWER(author) DESC, id`,
  author: Prisma.sql`LOWER(author), LOWER(title), id`,
  newest: Prisma.sql`"createdAt" DESC, id`,
  oldest: Prisma.sql`"createdAt", id`
};

const findPageOfBookIds = async (
  pattern: string,
  sort: BookSort,
  limit: number,
  offset: number
) => {
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Book"
    WHERE title ILIKE ${pattern} OR author ILIKE ${pattern}
    ORDER BY ${ORDER_BY[sort]}
    LIMIT ${limit} OFFSET ${offset}`;
  return rows.map((row) => row.id);
};

const countMatchingBooks = async (pattern: string) => {
  const [row] = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*) AS count FROM "Book"
    WHERE title ILIKE ${pattern} OR author ILIKE ${pattern}`;
  return Number(row.count);
};

export const listBooks = async ({ search, sort, page, limit }: ListBooksQuery) => {
  const pattern = `%${escapeLike(search ?? '')}%`;

  const [ids, total] = await Promise.all([
    findPageOfBookIds(pattern, sort, limit, (page - 1) * limit),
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

export const createBook = async (
  ownerId: string,
  input: CreateBookInput,
  upload?: UploadedImage
) =>
  prisma.book.create({
    data: {
      ownerId,
      title: input.title,
      author: input.author,
      imageUrl: upload ? await saveImage(upload, 'covers') : input.imageUrl
    }
  });

export const updateBook = async (
  bookId: string,
  userId: string,
  input: CreateBookInput,
  upload?: UploadedImage
) => {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) {
    throw new HttpError(404, 'Book not found');
  }
  if (book.ownerId !== userId) {
    throw new HttpError(403, 'You can only edit your own books');
  }

  const imageUrl = upload ? await saveImage(upload, 'covers') : (input.imageUrl ?? book.imageUrl);
  const updated = await prisma.book.update({
    where: { id: bookId },
    data: { title: input.title, author: input.author, imageUrl }
  });
  if (imageUrl !== book.imageUrl) {
    await removeImage(book.imageUrl);
  }
  return updated;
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
  await removeImage(book.imageUrl);
};

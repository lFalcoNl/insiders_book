import { z } from 'zod';
import { optionalImageUrl } from '../../lib/schemas';

export const createBookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  author: z.string().trim().min(1, 'Author is required').max(80),
  imageUrl: optionalImageUrl.optional()
});

export type CreateBookInput = z.infer<typeof createBookSchema>;

export const BOOK_SORTS = ['title', 'title-desc', 'author', 'newest', 'oldest'] as const;

export type BookSort = (typeof BOOK_SORTS)[number];

export const listBooksQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  sort: z.enum(BOOK_SORTS).default('title'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12)
});

export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;

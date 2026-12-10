import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .pipe(z.url('Enter a valid image URL').optional());

export const createBookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  author: z.string().trim().min(1, 'Author is required').max(80),
  imageUrl: optionalUrl.optional()
});

export type CreateBookInput = z.infer<typeof createBookSchema>;

import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .pipe(z.url('Enter a valid image URL').optional());

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
  avatarUrl: optionalUrl.optional()
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

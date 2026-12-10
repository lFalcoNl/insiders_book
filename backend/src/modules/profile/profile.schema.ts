import { z } from 'zod';
import { optionalImageUrl } from '../../lib/schemas';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
  avatarUrl: optionalImageUrl.optional()
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

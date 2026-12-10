import { z } from 'zod';

export const optionalImageUrl = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .pipe(z.url({ protocol: /^https?$/, message: 'Enter a valid image URL' }).optional());

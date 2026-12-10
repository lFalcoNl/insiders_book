import { z } from 'zod';
import { Role } from '../../generated/prisma/client';
import { newPasswordSchema } from '../../lib/password';

const name = z.string().trim().min(2, 'Name must be at least 2 characters').max(60);
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));
const password = newPasswordSchema;
const role = z.enum(Role);

export const createUserSchema = z.object({ name, email, password, role: role.default(Role.USER) });

export const updateUserSchema = z.object({
  name: name.optional(),
  email: email.optional(),
  password: password.optional(),
  role: role.optional()
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

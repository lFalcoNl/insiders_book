import type { User } from '../../generated/prisma/client';

export const toPublicUser = ({ id, name, email, role, avatarUrl, createdAt }: User) => ({
  id,
  name,
  email,
  role,
  avatarUrl,
  createdAt
});

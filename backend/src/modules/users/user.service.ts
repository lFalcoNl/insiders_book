import bcrypt from 'bcrypt';
import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { removeUploadedFile } from '../../lib/uploads';
import { toPublicUser } from './user.mapper';
import type { CreateUserInput, UpdateUserInput } from './user.schema';

const PASSWORD_SALT_ROUNDS = 10;

const assertEmailAvailable = async (email: string, exceptUserId?: string) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== exceptUserId) {
    throw new HttpError(409, 'Email is already registered');
  }
};

const findUserOrThrow = async (id: string) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new HttpError(404, 'User not found');
  }
  return user;
};

export const listUsers = async () => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    include: { _count: { select: { books: true } } }
  });

  return users.map((user) => ({ ...toPublicUser(user), booksCount: user._count.books }));
};

export const createUser = async ({ password, ...data }: CreateUserInput) => {
  await assertEmailAvailable(data.email);
  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { ...data, passwordHash, emailVerifiedAt: new Date() }
  });
  return toPublicUser(user);
};

export const updateUser = async (id: string, actorId: string, input: UpdateUserInput) => {
  await findUserOrThrow(id);

  if (id === actorId && input.role) {
    throw new HttpError(400, 'You cannot change your own role');
  }
  if (input.email) {
    await assertEmailAvailable(input.email, id);
  }

  const { password, ...data } = input;
  const passwordHash = password ? await bcrypt.hash(password, PASSWORD_SALT_ROUNDS) : undefined;
  const user = await prisma.user.update({ where: { id }, data: { ...data, passwordHash } });
  return toPublicUser(user);
};

export const deleteUser = async (id: string, actorId: string) => {
  if (id === actorId) {
    throw new HttpError(400, 'You cannot delete your own account');
  }
  const user = await prisma.user.findUnique({
    where: { id },
    select: { avatarUrl: true, books: { select: { imageUrl: true } } }
  });
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  await prisma.user.delete({ where: { id } });
  await Promise.all(
    [user.avatarUrl, ...user.books.map((book) => book.imageUrl)].map(removeUploadedFile)
  );
};

import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { removeImage, saveImage, type UploadedImage } from '../../lib/images';
import { toPublicUser } from '../users/user.mapper';
import type { UpdateProfileInput } from './profile.schema';

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      _count: { select: { books: true } },
      receivedRequests: {
        orderBy: { createdAt: 'desc' },
        include: {
          book: { select: { id: true, title: true, author: true } },
          requester: { select: { id: true, name: true, email: true } }
        }
      }
    }
  });
  if (!user) {
    throw new HttpError(401, 'User no longer exists');
  }

  return {
    user: toPublicUser(user),
    booksCount: user._count.books,
    incomingRequests: user.receivedRequests.map(({ id, createdAt, book, requester }) => ({
      id,
      createdAt,
      book,
      requester
    }))
  };
};

export const updateProfile = async (
  userId: string,
  { name, email, avatarUrl }: UpdateProfileInput,
  upload?: UploadedImage
) => {
  const current = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  const emailOwner = await prisma.user.findUnique({ where: { email } });
  if (emailOwner && emailOwner.id !== userId) {
    throw new HttpError(409, 'Email is already registered');
  }

  const nextAvatar = upload ? await saveImage(upload, 'avatars') : (avatarUrl ?? current.avatarUrl);
  const user = await prisma.user.update({
    where: { id: userId },
    data: { name, email, avatarUrl: nextAvatar }
  });

  if (nextAvatar !== current.avatarUrl) {
    await removeImage(current.avatarUrl);
  }
  return toPublicUser(user);
};

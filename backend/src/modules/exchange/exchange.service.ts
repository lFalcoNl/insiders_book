import { Prisma } from '../../generated/prisma/client';
import { HttpError } from '../../lib/http-error';
import { sendMail } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import { buildExchangeEmail } from './exchange.email';

export const requestExchange = async (bookId: string, requesterId: string) => {
  const book = await prisma.book.findUnique({ where: { id: bookId }, include: { owner: true } });
  if (!book) {
    throw new HttpError(404, 'Book not found');
  }
  if (book.ownerId === requesterId) {
    throw new HttpError(400, 'You cannot request an exchange for your own book');
  }

  const alreadyRequested = await prisma.exchangeRequest.findFirst({ where: { bookId, requesterId } });
  if (alreadyRequested) {
    throw new HttpError(409, 'You have already requested this book');
  }

  const requester = await prisma.user.findUniqueOrThrow({
    where: { id: requesterId },
    include: { books: { orderBy: { title: 'asc' }, select: { title: true, author: true } } }
  });

  const request = await prisma.exchangeRequest
    .create({ data: { bookId, requesterId, ownerId: book.ownerId } })
    .catch((error: unknown) => {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new HttpError(409, 'You have already requested this book');
      }
      throw error;
    });

  try {
    await sendMail({
      to: { email: book.owner.email, name: book.owner.name },
      replyTo: { email: requester.email, name: requester.name },
      ...buildExchangeEmail({
        requester: { name: requester.name, email: requester.email },
        requestedBook: book,
        requesterBooks: requester.books
      })
    });
  } catch (error) {
    await prisma.exchangeRequest.delete({ where: { id: request.id } });
    throw error;
  }

  return request;
};

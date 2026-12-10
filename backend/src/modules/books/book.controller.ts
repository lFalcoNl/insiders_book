import fs from 'node:fs/promises';
import type { Request, Response } from 'express';
import * as bookService from './book.service';
import { createBookSchema, listBooksQuerySchema } from './book.schema';

export const listBooks = async (req: Request, res: Response) => {
  res.json(await bookService.listBooks(listBooksQuerySchema.parse(req.query)));
};

export const getBook = async (req: Request<{ id: string }>, res: Response) => {
  res.json(await bookService.getBook(req.params.id));
};

export const listMyBooks = async (req: Request, res: Response) => {
  res.json(await bookService.listUserBooks(req.user!.id));
};

export const createMyBook = async (req: Request, res: Response) => {
  const parsed = createBookSchema.safeParse(req.body);
  if (!parsed.success) {
    if (req.file) await fs.rm(req.file.path, { force: true });
    throw parsed.error;
  }
  const input = parsed.data;
  const book = await bookService.createBook(req.user!.id, input, req.file?.filename);
  res.status(201).json(book);
};

export const updateMyBook = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const input = createBookSchema.parse(req.body);
    res.json(await bookService.updateBook(req.params.id, req.user!.id, input, req.file?.filename));
  } catch (error) {
    if (req.file) await fs.rm(req.file.path, { force: true });
    throw error;
  }
};

export const deleteBook = async (req: Request<{ id: string }>, res: Response) => {
  await bookService.deleteBook(req.params.id, req.user!.id, req.user!.role === 'ADMIN');
  res.status(204).end();
};

import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as bookController from './book.controller';

export const booksRouter = Router();

booksRouter.get('/', bookController.listBooks);
booksRouter.get('/:id', bookController.getBook);
booksRouter.delete('/:id', authenticate, bookController.deleteBook);

import { Router } from 'express';
import * as bookController from './book.controller';

export const booksRouter = Router();

booksRouter.get('/', bookController.listBooks);
booksRouter.get('/:id', bookController.getBook);

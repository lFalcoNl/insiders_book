import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { uploadImage } from '../../middleware/upload';
import * as bookController from './book.controller';

export const myBooksRouter = Router();

myBooksRouter.use(authenticate);
myBooksRouter.get('/', bookController.listMyBooks);
myBooksRouter.post('/', uploadImage, bookController.createMyBook);
myBooksRouter.patch('/:id', uploadImage, bookController.updateMyBook);

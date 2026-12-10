import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as exchangeController from './exchange.controller';

export const exchangeRouter = Router();

exchangeRouter.post('/books/:id/exchange-requests', authenticate, exchangeController.requestExchange);

import type { Request, Response } from 'express';
import * as exchangeService from './exchange.service';

export const requestExchange = async (req: Request<{ id: string }>, res: Response) => {
  const request = await exchangeService.requestExchange(req.params.id, req.user!.id);
  res.status(201).json({ id: request.id, createdAt: request.createdAt });
};

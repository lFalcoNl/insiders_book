import type { Request, Response } from 'express';
import * as userService from './user.service';

export const listUsers = async (_req: Request, res: Response) => {
  res.json(await userService.listUsers());
};

export const createUser = async (req: Request, res: Response) => {
  res.status(201).json(await userService.createUser(req.body));
};

export const updateUser = async (req: Request<{ id: string }>, res: Response) => {
  res.json(await userService.updateUser(req.params.id, req.user!.id, req.body));
};

export const deleteUser = async (req: Request<{ id: string }>, res: Response) => {
  await userService.deleteUser(req.params.id, req.user!.id);
  res.status(204).end();
};

import type { Request, Response } from 'express';
import * as authService from './auth.service';

export const register = async (req: Request, res: Response) => {
  res.status(201).json(await authService.register(req.body));
};

export const login = async (req: Request, res: Response) => {
  res.json(await authService.login(req.body));
};

export const me = async (req: Request, res: Response) => {
  res.json(await authService.getCurrentUser(req.user!.id));
};

export const forgotPassword = async (req: Request, res: Response) => {
  await authService.requestPasswordReset(req.body);
  res.json({ message: 'If an account with this email exists, a reset link has been sent' });
};

export const resetPassword = async (req: Request, res: Response) => {
  await authService.resetPassword(req.body);
  res.json({ message: 'Password updated' });
};

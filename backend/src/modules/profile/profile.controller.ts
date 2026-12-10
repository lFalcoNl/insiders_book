import type { Request, Response } from 'express';
import * as profileService from './profile.service';
import { updateProfileSchema } from './profile.schema';

export const getProfile = async (req: Request, res: Response) => {
  res.json(await profileService.getProfile(req.user!.id));
};

export const updateProfile = async (req: Request, res: Response) => {
  const input = updateProfileSchema.parse(req.body);
  res.json(await profileService.updateProfile(req.user!.id, input, req.file));
};

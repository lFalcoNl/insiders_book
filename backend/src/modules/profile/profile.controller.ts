import fs from 'node:fs/promises';
import type { Request, Response } from 'express';
import * as profileService from './profile.service';
import { updateProfileSchema } from './profile.schema';

export const getProfile = async (req: Request, res: Response) => {
  res.json(await profileService.getProfile(req.user!.id));
};

export const updateProfile = async (req: Request, res: Response) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    if (req.file) await fs.rm(req.file.path, { force: true });
    throw parsed.error;
  }
  res.json(await profileService.updateProfile(req.user!.id, parsed.data, req.file?.filename));
};

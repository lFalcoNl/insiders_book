import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { uploadImage } from '../../middleware/upload';
import * as profileController from './profile.controller';

export const profileRouter = Router();

profileRouter.use(authenticate);
profileRouter.get('/', profileController.getProfile);
profileRouter.patch('/', uploadImage, profileController.updateProfile);

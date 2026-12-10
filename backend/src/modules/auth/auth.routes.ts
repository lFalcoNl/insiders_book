import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { emailLimiter } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate';
import * as authController from './auth.controller';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema
} from './auth.schema';

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), authController.register);
authRouter.post('/verify-email', validateBody(verifyEmailSchema), authController.verifyEmail);
authRouter.post(
  '/resend-verification',
  emailLimiter,
  validateBody(resendVerificationSchema),
  authController.resendVerification
);
authRouter.post('/login', validateBody(loginSchema), authController.login);
authRouter.post(
  '/forgot-password',
  emailLimiter,
  validateBody(forgotPasswordSchema),
  authController.forgotPassword
);
authRouter.post('/reset-password', validateBody(resetPasswordSchema), authController.resetPassword);
authRouter.get('/me', authenticate, authController.me);

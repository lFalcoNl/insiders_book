import { Router } from 'express';
import { Role } from '../../generated/prisma/client';
import { authenticate, requireRole } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import * as userController from './user.controller';
import { createUserSchema, updateUserSchema } from './user.schema';

export const adminUsersRouter = Router();

adminUsersRouter.use(authenticate, requireRole(Role.ADMIN));
adminUsersRouter.get('/', userController.listUsers);
adminUsersRouter.post('/', validateBody(createUserSchema), userController.createUser);
adminUsersRouter.patch('/:id', validateBody(updateUserSchema), userController.updateUser);
adminUsersRouter.delete('/:id', userController.deleteUser);

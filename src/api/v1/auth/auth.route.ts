import express from 'express';
import { celebrate } from 'celebrate';

import userController, { forgotPasswordController, resetPasswordController } from './auth.controller';
import userSchema from './auth.schema'

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Auth Healthy check completed successfully',
  });
});

router.post(
  '/register',
  celebrate(userSchema.register),
  userController.register,
);
router.post(
  '/login',
  celebrate(userSchema.login),
  userController.login,
);
router.get('/me', userController.self);
router.post('/forgotPassword', celebrate(userSchema.forgotPassword), forgotPasswordController);
router.post('/resetPassword', celebrate(userSchema.resetPassword), resetPasswordController);

export default router;

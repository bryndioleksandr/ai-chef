import { Router } from 'express';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema } from '../schemas/auth';
import { validateToken } from '../middleware/auth';
import * as authController from '../controllers/auth';
import {loginMinuteLimiter} from "../middleware/rate-limit";

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', loginMinuteLimiter, validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', validateToken, authController.me);
router.post('/refresh', authController.refreshToken);

export default router;
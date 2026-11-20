import { Router } from 'express';
import authRouter from './auth';
import recipeRouter from './recipe';
import assistantRouter from './assistant';

const router = Router();

router.use('/auth', authRouter);
router.use('/recipe', recipeRouter);
router.use('/assistant', assistantRouter);

export default router;
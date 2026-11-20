import {Router} from 'express';
import {assistantChatRequestSchema} from '@ai-chef/shared';
import {validate} from '../middleware/validate';
import {validateToken} from '../middleware/auth';
import {assistantHourLimiter, assistantMinuteLimiter} from '../middleware/rate-limit';
import * as assistantController from '../controllers/assistant';

const router = Router();

router.post(
    '/chat',
    validateToken,
    assistantMinuteLimiter,
    assistantHourLimiter,
    validate(assistantChatRequestSchema),
    assistantController.chat,
);

export default router;

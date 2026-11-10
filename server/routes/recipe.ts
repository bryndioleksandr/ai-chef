import { Router } from 'express';
import { validate } from '../middleware/validate';
import * as recipeController from '../controllers/recipe';
import {recipeRequestSchema} from "@ai-chef/shared";
import {aiDailyLimiter, aiHourLimiter, aiMinuteLimiter} from "../middleware/rate-limit";

const router = Router();

router.post('/generate', aiMinuteLimiter, aiHourLimiter, aiDailyLimiter,  validate(recipeRequestSchema), recipeController.generateRecipeStream);

export default router;
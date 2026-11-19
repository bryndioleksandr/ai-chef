import { Router } from 'express';
import { validate } from '../middleware/validate';
import * as recipeController from '../controllers/recipe';
import {recipeRequestSchema, saveRecipeSchema} from "@ai-chef/shared";
import {aiDailyLimiter, aiHourLimiter, aiMinuteLimiter} from "../middleware/rate-limit";
import {validateToken} from "../middleware/auth";

const router = Router();

router.post('/generate', aiMinuteLimiter, aiHourLimiter, aiDailyLimiter,  validate(recipeRequestSchema), recipeController.generateRecipeStream);
router.post('/previews', aiMinuteLimiter, aiHourLimiter, aiDailyLimiter,  validate(recipeRequestSchema), recipeController.generateRecipePreviews);
router.post('/save', validateToken, validate(saveRecipeSchema), recipeController.save)
router.get('/', validateToken, recipeController.list);
router.post('/filter-saved', validateToken, recipeController.getFilteredSavedRecipes);
router.get('/all-preferences', validateToken, recipeController.getAllPreferences);
router.get('/:id', validateToken, recipeController.getOne);

export default router;
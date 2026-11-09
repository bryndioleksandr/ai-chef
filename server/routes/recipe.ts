import { Router } from 'express';
import { validate } from '../middleware/validate';
import * as recipeController from '../controllers/recipe';
import {recipeRequestSchema} from "@ai-chef/shared";

const router = Router();

router.post('/generate', validate(recipeRequestSchema), recipeController.generateRecipe);

export default router;
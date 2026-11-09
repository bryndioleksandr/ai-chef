import {Request, Response} from 'express';
import type {RecipeRequest} from '@ai-chef/shared';
import * as recipeService from '../services/recipe';

// req.body was already validated and parsed by validate(recipeRequestSchema) in the route.
// Express 5 forwards rejected promises to the global error handler, so no try/catch needed.
export const generateRecipe = async (req: Request, res: Response) => {
    const recipe = await recipeService.generate(req.body as RecipeRequest);
    res.status(200).json(recipe);
};

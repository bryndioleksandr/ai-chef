import {z} from 'zod';
import {recipeRequestSchema} from './recipe-request.schema';
import {recipeResponseSchema} from './recipe-response.schema';
import {unsplashImageResponseSchema} from './unsplash-image.schema';

export const saveRecipeSchema = z.object({
    recipeRequest: recipeRequestSchema,
    recipeResponse: recipeResponseSchema,
    image: unsplashImageResponseSchema.nullable().optional(),
});

export type SaveRecipeInput = z.infer<typeof saveRecipeSchema>;

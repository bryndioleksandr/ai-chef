import {z} from 'zod';
import {COOKING_DIFFICULTIES, recipeResponseSchema} from './recipe-response.schema';
import {unsplashImageResponseSchema} from './unsplash-image.schema';

export const savedRecipeSummarySchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    difficulty: z.enum(COOKING_DIFFICULTIES),
    servings: z.number(),
    prepTimeMinutes: z.number(),
    cookTimeMinutes: z.number(),
    calories: z.number().nullable(),
    image: z.object({
        url: z.string(),
        alt: z.string().nullable(),
        photographer: z.string(),
    }).nullable(),
    createdAt: z.string(),
});

export const savedRecipeSchema = z.object({
    id: z.string(),
    createdAt: z.string(),
    recipe: recipeResponseSchema,
    image: unsplashImageResponseSchema.nullable(),
});

export const savedRecipeListSchema = z.object({
    recipes: z.array(savedRecipeSummarySchema),
});

export type SavedRecipeSummary = z.infer<typeof savedRecipeSummarySchema>;
export type SavedRecipe = z.infer<typeof savedRecipeSchema>;

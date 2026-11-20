import {z} from 'zod';
import {COOKING_DIFFICULTIES, nutritionMacrosSchema} from "./recipe-response.schema";
import {unsplashImageResponseSchema} from "./unsplash-image.schema";

export const shortRecipePreviewSchema = z.object({
    imageSearchQuery: z.string().min(1).max(80).describe('English search query for finding a photo of the finished dish on Unsplash. 2-4 words, under 30 characters'),
    title: z.string().min(3).describe('Short appetizing dish name, plain text, no markdown'),
    description: z.string().min(10).describe('One or two sentences describing the dish'),
    totalTimeMinutes: z.number().min(1).max(4320).describe('Active preparation and cooking time in minutes'),
    difficulty: z.enum(COOKING_DIFFICULTIES).describe('Easy = few basic steps, Medium = some technique, Hard = advanced technique or timing, Expert = professional skill'),
    ingredientsNames: z.array(z.string().max(60)).max(15).describe('List of ingredients for recipe preview'),
    estimatedNutrition: nutritionMacrosSchema.omit({'fiberG':true}).describe('Estimates only, totals for the whole recipe'),
});

export const shortPreviewsListSchema = z.object({
    recipePreviews: z.array(shortRecipePreviewSchema),
});

export const recipePreviewWithImageSchema = shortRecipePreviewSchema.extend({
    image: unsplashImageResponseSchema.nullable(),
});

export const recipePreviewsResponseSchema = z.object({
    recipePreviews: z.array(recipePreviewWithImageSchema),
});

export type RecipePreview = z.infer<typeof shortRecipePreviewSchema>;
export type RecipePreviewList = z.infer<typeof shortPreviewsListSchema>;
export type RecipePreviewWithImage = z.infer<typeof recipePreviewWithImageSchema>;
export type RecipePreviewsResponse = z.infer<typeof recipePreviewsResponseSchema>;

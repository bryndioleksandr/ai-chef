import {z} from 'zod';
import {ingredientSchema} from './ingredient.schema.ts';

export const CUISINES = ['italian', 'asian', 'mexican', 'mediterranean', 'american', 'indian', 'french', 'ukrainian'] as const;
export const DIETS = ['none', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'gym_lean_bulk', 'gym_bulk', 'gym_cutting'] as const;
export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert'] as const;
export const EXTRA_INGREDIENTS = ['none', 'few', 'any'] as const;

// Spices are free text (presets in the UI + custom ones), normalized to lowercase
export const MAX_SPICES = 30;
export const spiceSchema = z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Enter a spice')
    .max(40, 'At most 40 characters');

export const preferencesSchema = z.object({
    servings: z.number().int().min(1).max(12),
    cuisine: z.array(z.enum(CUISINES)).max(CUISINES.length),
    mealType: z.array(z.enum(MEAL_TYPES)).max(MEAL_TYPES.length),
    diet: z.enum(DIETS),
    spices: z.array(spiceSchema).max(MAX_SPICES), // empty = AI may assume common spices
    excluded: z.array(z.string().trim().min(1).max(40)).max(15),
    maxTimeMinutes: z.number().int().min(5).max(480).optional(),
    allowExtraIngredients: z.enum(EXTRA_INGREDIENTS),
    assumePantryStaples: z.boolean(),
});

export const recipeRequestSchema = z.object({
    ingredients: z.array(ingredientSchema).min(1, 'Add at least one ingredient').max(30),
    preferences: preferencesSchema,
});

export type Cuisine = (typeof CUISINES)[number];
export type Diet = (typeof DIETS)[number];
export type MealType = (typeof MEAL_TYPES)[number];
export type ExtraIngredients = (typeof EXTRA_INGREDIENTS)[number];

export type Preferences = z.infer<typeof preferencesSchema>;
export type RecipeRequest = z.infer<typeof recipeRequestSchema>;

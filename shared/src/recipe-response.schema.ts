import {z} from 'zod';
import {ingredientSchema} from "./ingredient.schema";
export const COOKING_DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'] as const;

const stepsSchema = z.object({
    order: z.number().min(1).max(99).describe('Step number starting from 1, in cooking order'),
    instruction: z.string().describe('One clear action in imperative form, e.g. "Dice the onion". Plain text, no numbering, no markdown'),
    durationMinutes: z.number().positive().optional().describe('Only include if the step is timed (simmering, baking, resting)'),
});

export const nutritionMacrosSchema = z.object({
    calories: z.number().nonnegative().describe('Estimated kcal for the WHOLE recipe (all servings), integer'),
    proteinG: z.number().nonnegative().describe('Estimated grams of protein for the whole recipe'),
    carbsG: z.number().nonnegative().describe('Estimated grams of carbohydrates for the whole recipe'),
    fatG: z.number().nonnegative().describe('Estimated grams of fat for the whole recipe'),
    fiberG: z.number().nonnegative().optional().describe('Estimated grams of fiber for the whole recipe, if known'),
})

const recipeIngredientSchema = ingredientSchema.omit({id: true, mustUse: true}).extend({
    name: ingredientSchema.shape.name.describe(
        'Just the ingredient name, max 60 characters, e.g. "Garlic cloves" or "Extra virgin olive oil". No amounts, no splits between steps, no parentheses or prep notes',
    ),
});

export const recipeResponseSchema = z.object({
    imageSearchQuery: z.string().min(1).max(30).optional().describe('Short English search query for finding photo via unsplash of the finished dish'),
    title: z.string().min(3).describe('Short appetizing dish name, plain text, no markdown'),
    description: z.string().min(10).describe('One or two sentences describing the dish'),
    servings: z.number().min(1).max(12).describe('Number of servings this recipe yields'),
    prepTimeMinutes: z.number().min(1).max(4320).describe('Active preparation time in minutes'),
    cookTimeMinutes: z.number().min(1).max(4320).describe('Cooking time in minutes'),
    difficulty: z.enum(COOKING_DIFFICULTIES).describe('Easy = few basic steps, Medium = some technique, Hard = advanced technique or timing, Expert = professional skill'),
    ingredients: z.array(recipeIngredientSchema).describe('All ingredients used, including extras and pantry staples, with amounts'),
    steps: z.array(stepsSchema).min(1),
    totalWeightG: z.number().positive().max(50000).optional().describe('Estimated weight in grams of the whole finished dish, as served after cooking, integer. Used to compute nutrition per 100 g'),
    nutritionMacrosTotal: nutritionMacrosSchema.describe('Estimates only, totals for the whole recipe. Divide by servings for per-serving values'),
    safety: z.string().optional().describe('Brief best-effort note on common allergens present. Never claim the dish is allergen-free or medically safe')
});

export type Nutritions = z.infer<typeof nutritionMacrosSchema>;
export type CookingDifficulty = (typeof COOKING_DIFFICULTIES)[number];
export type RecipeResponse = z.infer<typeof recipeResponseSchema>;

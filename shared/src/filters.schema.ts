import {DIETS, excludedItemSchema, preferencesSchema, spiceSchema} from "./recipe-request.schema";
import {COOKING_DIFFICULTIES, recipeResponseSchema} from "./recipe-response.schema";
import {z} from "zod";

export const RANGE_KEYS = ['calories', 'proteinG', 'carbsG', 'fatG', 'cookTimeMinutes', 'prepTimeMinutes', 'servings'] as const;
export type RangeKey = (typeof RANGE_KEYS)[number];

export const GROUP_KEYS = ['diets', 'cuisines', 'mealTypes', 'ambition', 'difficulty', 'spices', 'excluded'] as const;
export type GroupKey = (typeof GROUP_KEYS)[number];


export interface Selected {
    groups: Partial<Record<GroupKey, string[]>>;
    ranges: Partial<Record<RangeKey, {min: number; max: number}>>;
}

const rangeSchema = z.object({min: z.number(), max: z.number()}).nullable();

export const filterOptionsSchema = z.object({
    preferences: preferencesSchema.partial().optional(),
    responseOptions: recipeResponseSchema.omit({
        title: true,
        description: true,
        imageSearchQuery: true,
        ingredients: true,
        steps: true,
        safety: true,
    }),
});

export const filterOptionsListSchema = z.object({
    recipePreferences: z.array(filterOptionsSchema),
});

export const rangesSchema = z.object({
    calories: rangeSchema,
    proteinG: rangeSchema,
    carbsG: rangeSchema,
    fatG: rangeSchema,
    cookTimeMinutes: rangeSchema,
    prepTimeMinutes: rangeSchema,
    servings: rangeSchema,
});

export const accumulatedFilterOptionsSchema = z.object({
    diets: z.array(z.enum(DIETS).exclude(['none'])),
    cuisines: z.array(preferencesSchema.shape.cuisine.element),
    mealTypes: z.array(preferencesSchema.shape.mealType.element),
    spices: z.array(spiceSchema),
    ambition: z.array(preferencesSchema.shape.ambition),
    excluded: z.array(excludedItemSchema),
    difficulty: z.array(z.enum(COOKING_DIFFICULTIES)),
    ranges: rangesSchema,
});


export type Ranges = z.infer<typeof rangesSchema>;
export type FilterOptions = z.infer<typeof filterOptionsSchema>;
export type AccumulatedFilterOptions = z.infer<typeof accumulatedFilterOptionsSchema>;
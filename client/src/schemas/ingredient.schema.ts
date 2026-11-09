import {z} from 'zod';

export const INGREDIENT_UNITS = ['g', 'kg', 'ml', 'l', 'pcs', 'tsp', 'tbsp'] as const;

const exactQuantitySchema = z.object({
    type: z.literal('exact'),
    amount: z.coerce
        .number({message: 'Enter a number'})
        .positive('Must be greater than 0')
        .max(100_000, 'Too large'),
    unit: z.enum(INGREDIENT_UNITS, {message: 'Choose a measurement unit'}),
});

const plentyQuantitySchema = z.object({type: z.literal('plenty')});   // "I have lots, AI decides"
const toTasteQuantitySchema = z.object({type: z.literal('to_taste')}); // spices, salt

export const quantitySchema = z.discriminatedUnion('type', [
    exactQuantitySchema,
    plentyQuantitySchema,
    toTasteQuantitySchema,
]);

export const ingredientSchema = z.object({
    id: z.uuid(),
    name: z
        .string()
        .trim()
        .min(1, 'Enter an ingredient')
        .max(60, 'At most 60 characters'),
    quantity: quantitySchema,
    mustUse: z.boolean().optional(),
});

export type IngredientUnit = (typeof INGREDIENT_UNITS)[number];
export type Quantity = z.infer<typeof quantitySchema>;
export type Ingredient = z.infer<typeof ingredientSchema>;

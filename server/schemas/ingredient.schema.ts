import { z } from 'zod';

export const ingredientSchema = z.object({
    ingredient: z
        .string()
        .min(1, 'At least 1 character')
        .max(254, 'Too long'),
    amount: z.coerce.number({ message: "Enter a number" }).positive(),
    unit: z.enum(["g", "kg", "ml", "l", "pcs"], {
        message: "Choose a measurement unit"
    }),
})

export type IngredientData = z.infer<typeof ingredientSchema>
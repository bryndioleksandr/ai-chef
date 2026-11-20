import {z} from 'zod';
import {recipeResponseSchema as generatedRecipeSchema} from "./recipe-response.schema";

const aiSavedRecipeSchema = z.object({
    type: z.literal('savedRecipe'),
    id: z.string().regex(/^[a-f\d]{24}$/i),
});

const aiGeneratedRecipeSchema = z.object({
    type: z.literal('generatedRecipe'),
    recipe: generatedRecipeSchema,
});

const contextSchema = z.discriminatedUnion('type', [aiSavedRecipeSchema, aiGeneratedRecipeSchema]);

export const assistantChatRequestSchema = z.object({
    context: contextSchema,
    messages: z.array(
        z.object({
            role: z.enum(['user', 'assistant']),
            content: z.string().min(1).max(1000),
        })
    ).min(1).max(20).refine(
        (messages) => messages[messages.length - 1].role === 'user',
        'Last message must be from the user',
    ),
});

export const assistantChatResponseSchema = z.object({
    reply: z.string(),
});

export type ContextType = z.infer<typeof contextSchema>
export type AssistantChatRequest = z.infer<typeof assistantChatRequestSchema>;
export type AssistantChatResponse = z.infer<typeof assistantChatResponseSchema>;

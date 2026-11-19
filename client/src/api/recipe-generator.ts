import {
    type RecipePreviewWithImage, recipePreviewsResponseSchema,
    type RecipeRequest,
    type RecipeResponse, type SaveRecipeInput, 
    type UnsplashImageResponse,
    unsplashImageResponseSchema
} from "@ai-chef/shared";
import  {recipeResponseSchema} from "@ai-chef/shared";
import {createParser} from "eventsource-parser";
import {serverErrorSchema} from "../helpers/errors.ts";
import {z} from "zod";
import {api} from "./client.ts";

const streamErrorSchema = z.object({message: z.string(), code: z.string()});
const streamTextSchema = z.object({text: z.string()});

type StreamCallbacks = {
    onText: (text: string) => void;
    onImage: (image: UnsplashImageResponse) => void;
};


export const recipeGeneratorApi = {
    // generate: async (data: RecipeRequest) => {
    //     const res = await api.post<RecipeResponse | string>('/recipe/generate', data);
    //     return res.data;
    // },
    previews: async (data: RecipeRequest, signal?: AbortSignal): Promise<RecipePreviewWithImage[]> => {
        const response = await api.post<unknown>('/recipe/previews', data, {signal});
        const parsed = recipePreviewsResponseSchema.safeParse(response.data);
        if (!parsed.success) {
            console.error('Invalid previews from server:', parsed.error);
            throw new Error('Server returned invalid recipe suggestions');
        }
        return parsed.data.recipePreviews;
    },
    generate: async (data: RecipeRequest, callbacks: StreamCallbacks, signal?:AbortSignal):Promise<RecipeResponse> => {
        const response = await fetch('http://localhost:5501/recipe/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            signal,
            body: JSON.stringify(data),
        });
        if (!response.ok || !response.body) {
            const res = await response.json();
            const error = serverErrorSchema.safeParse(res.data);
            if (error.success) {
                throw new Error(error.data.error.message + error.data.error.code);
            }
            else throw new Error('Failed to start recipe generation');
        }
        let recipe: RecipeResponse | null = null;
        let streamError: Error | null = null;
        const parser = createParser({
            onEvent(event) {
                if (event.data === '[DONE]') return;

                let payload: unknown;
                try {
                    payload = JSON.parse(event.data);
                } catch {
                    streamError = new Error('Malformed event from server');
                    return;
                }

                if (event.event === 'complete') {
                    const result = recipeResponseSchema.safeParse(payload);
                    if (!result.success) {
                        console.error('Invalid recipe from server:', result.error);
                        streamError = new Error('Server returned an invalid recipe');
                        return;
                    }
                    recipe = result.data;
                    return;
                }

                if(event.event === 'image') {
                    const result = unsplashImageResponseSchema.safeParse(payload);
                    if (result.success) callbacks.onImage(result.data);
                    else console.warn('Ignoring invalid image from server:', result.error);
                    return;
                }

                if (event.event === 'error') {
                    const result = streamErrorSchema.safeParse(payload);
                    streamError = new Error(
                        result.success ? `${result.data.message} (${result.data.code})` : 'Recipe generation failed',
                    );
                    return;
                }

                const result = streamTextSchema.safeParse(payload);
                if (result.success) {
                    callbacks.onText(result.data.text);
                }
            },
        });
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        try {
            while(true) {
                const {value, done} = await reader.read();
                parser.feed(decoder.decode(value, {stream: !done}));
                if (done) break;

                if (streamError) {
                    throw streamError;
                }
            }
        } finally {
            reader.releaseLock();
        }
        if (streamError) throw streamError;

        const finalRecipe = recipe as RecipeResponse | null;
        if (!finalRecipe) {
            throw new Error('Recipe generation completed without a result');
        }

        return finalRecipe;
    },
    save: async(data: SaveRecipeInput) => {
        const res = await api.post<{id: string, createdAt: string}>('/recipe/save', data);
        return res.data;
    }
};
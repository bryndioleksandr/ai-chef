import type {RecipeRequest, RecipeResponse} from "@ai-chef/shared";
import  {recipeResponseSchema} from "@ai-chef/shared";
import {createParser} from "eventsource-parser";
import {serverErrorSchema} from "../helpers/errors.ts";

type StreamCallbacks = {
    onText: (text: string) => void;
};


export const recipeGeneratorApi = {
    // generate: async (data: RecipeRequest) => {
    //     const res = await api.post<RecipeResponse | string>('/recipe/generate', data);
    //     return res.data;
    // },
    generate: async (data: RecipeRequest, callbacks: StreamCallbacks):Promise<RecipeResponse> => {
        const response = await fetch('http://localhost:5501/recipe/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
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
                if (event.event === 'complete') {
                    recipe =  recipeResponseSchema.safeParse(event.data).data;
                    return;
                }

                if (event.event === 'error') {
                    const error = recipeResponseSchema.safeParse(event.data).error;
                    streamError = new Error(error.message);
                    return;
                }

                if (event.data === '[DONE]') return;

                const parsed = JSON.parse(event.data);

                if (parsed.text) {
                    callbacks.onText(parsed.text);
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

        if (!recipe) {
            throw new Error('Recipe generation completed without a result');
        }

        return recipe;
    },
};
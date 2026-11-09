import {api} from './client.ts'
import type {RecipeRequest, RecipeResponse} from "@ai-chef/shared";

export const recipeGeneratorApi = {
    generate: async (data: RecipeRequest) => {
        const res = await api.post<RecipeResponse>('/recipe/generate', data);
        return res.data;
    },
}
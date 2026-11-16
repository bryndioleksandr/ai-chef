import {
    savedRecipeListSchema,
    savedRecipeSchema,
    filterOptionsListSchema
} from "@ai-chef/shared";
import {api} from "./client.ts";

export const recipesApi = {
    list: async (signal?: AbortSignal) => {
        const res = await api.get('/recipe', {signal});
        return savedRecipeListSchema.parse(res.data).recipes;
    },
    get: async (id: string, signal?: AbortSignal) => {
        const res = await api.get(`/recipe/${encodeURIComponent(id)}`, {signal});
        return savedRecipeSchema.parse(res.data);
    },
    getRecipesPreferences: async (signal?: AbortSignal) => {
        const res = await api.get('/recipe/all-preferences', {signal});
        return filterOptionsListSchema.parse(res.data).recipePreferences;
    },
};

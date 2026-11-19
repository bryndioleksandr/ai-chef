import {Request, Response} from 'express';
import type {RecipeRequest, SaveRecipeInput} from '@ai-chef/shared';
import * as recipeService from '../services/recipe';
import {
    generateStream,
    saveRecipe,
    listRecipes,
    getRecipe,
    getRecipesPreferences,
    filterSavedRecipes
} from "../services/recipe";
import {logger, normalizeError} from "../utils";
import {searchRecipeImage} from "../services/unsplash";


export const generateRecipe = async (req: Request, res: Response) => {
    const recipe = await recipeService.generate(req.body as RecipeRequest);
    res.status(200).json(recipe);
};

export const generateRecipePreviews = async (req: Request, res: Response) => {
    const previews = await recipeService.generatePreviews(req.body as RecipeRequest);
    res.status(200).json(previews);
};

export const generateRecipeStream = async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const controller = new AbortController();

    const regex = /"imageSearchQuery"\s*:\s*"((?:\\.|[^"\\])*)"/;
    let buffer = '';
    let imageSearchQuery:string | null = null;
    let imagePromise: Promise<void> = Promise.resolve();

    res.on('close', () => {
        if(!res.writableEnded) {
            controller.abort();
        }
    });

    try {
        const recipe = await generateStream(
            req.body,
            (text) => {
                if (!res.destroyed && !res.writableEnded) {
                    buffer += text;
                    if(!imageSearchQuery) {
                        const match = buffer.match(regex);
                        if(match) {
                            imageSearchQuery = JSON.parse(`"${match[1]}"`);
                            console.log('Image search query:', imageSearchQuery);
                            imagePromise = searchRecipeImage(imageSearchQuery || '', controller.signal)
                                .then((image) => {
                                    if (!image || res.destroyed || res.writableEnded) return;
                                    res.write(
                                        `event: image\ndata: ${JSON.stringify(image)}\n\n`
                                    );
                                })
                                .catch((err) => {
                                    logger.warn(`Image search failed: ${err}`);
                                });
                        }
                    }
                    res.write(
                        `data: ${JSON.stringify({ text })}\n\n`,
                    );
                }
            },
            controller.signal
        );

        await imagePromise;
        res.write(
            `event: complete\ndata: ${JSON.stringify(recipe)}\n\n`,
        );

        res.end();

    } catch (error) {
        if (controller.signal.aborted || res.destroyed) {
            return;
        }
        const {code, message} = normalizeError(error);
        logger.error(`${message}:, ${code}`);
        if (!res.destroyed && !res.writableEnded) {
            res.write(
                `event: error\ndata: ${JSON.stringify({message, code})}\n\n`,
            );

            res.end();
        }
    }
};

export const save = async (req: Request, res: Response) => {
    const recipe = await saveRecipe(req.user!.id, req.body as SaveRecipeInput);
    res.status(201).json({id: recipe.id, createdAt: recipe.createdAt});
}

export const list = async (req: Request, res: Response) => {
    const recipes = await listRecipes(req.user!.id);
    res.status(200).json({recipes});
}

export const getOne = async (req: Request, res: Response) => {
    const recipe = await getRecipe(req.user!.id, req.params.id as string);
    res.status(200).json(recipe);
}

export const getAllPreferences = async (req: Request, res: Response) => {
    const recipePreferences = await getRecipesPreferences(req.user!.id);
    res.status(200).json({recipePreferences})
}

export const getFilteredSavedRecipes = async (req: Request, res: Response) => {
    const filters = req.body;
    console.log('filtersss:', filters);
    console.log('body:', req.body)
    const filteredRecipes = await filterSavedRecipes(req.user!.id, filters);
    res.status(200).json({recipes: filteredRecipes});
}
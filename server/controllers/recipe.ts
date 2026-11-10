import {Request, Response} from 'express';
import type {RecipeRequest} from '@ai-chef/shared';
import * as recipeService from '../services/recipe';
import {generateStream} from "../services/recipe";
import {logger, normalizeError} from "../utils";


export const generateRecipe = async (req: Request, res: Response) => {
    const recipe = await recipeService.generate(req.body as RecipeRequest);
    res.status(200).json(recipe);
};

export const generateRecipeStream = async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
        const recipe = await generateStream(
            req.body,
            (text) => {
                if (!res.destroyed && !res.writableEnded) {
                    res.write(
                        `data: ${JSON.stringify({ text })}\n\n`,
                    );
                }
            },
        );

        res.write(
            `event: complete\ndata: ${JSON.stringify(recipe)}\n\n`,
        );

        res.end();

    } catch (error) {
        const {code, message} = normalizeError(error);
        logger.error(`${message}:, ${code}`);
        if (!res.destroyed && !res.writableEnded) {
            res.write(
                `event: error\ndata: ${{message, code}}\n\n`,
            );

            res.end();
        }
    }
};


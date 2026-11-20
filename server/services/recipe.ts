import {Anthropic} from '@anthropic-ai/sdk';
import {zodOutputFormat} from '@anthropic-ai/sdk/helpers/zod';
import {
    RecipeRequest, RecipeResponse, SaveRecipeInput, SavedRecipe, SavedRecipeSummary, UnsplashImageResponse, Preferences,
    FilterOptions, Selected, GroupKey, RangeKey, shortPreviewsListSchema, type RecipePreviewsResponse
} from '@ai-chef/shared';
import {recipeResponseSchema, unsplashImageResponseSchema} from '@ai-chef/shared';
import {client} from '../config/anthropic';
import {logger} from '../utils';
import {BadGatewayError, NotFoundError, ServiceUnavailableError, UnprocessableError} from '../utils/AppError';
import {ASK_RECIPE_PREVIEWS, buildUserPrompt, SYSTEM_PROMPT} from './recipe-prompt';
import {isValidObjectId} from "mongoose";
import {Recipe} from "../models/recipe";
import {searchRecipeImage} from './unsplash';

const MODEL = 'claude-sonnet-5-5';
const MAX_OUTPUT_TOKENS = 4000;
const REQUEST_TIMEOUT_MS = 60_000;

/**
 * Translate anything thrown by the Anthropic SDK into an AppError the client can safely see.
 * Order matters: APIError extends AnthropicError, so the specific check goes first.
 */
const toAppError = (err: unknown): Error => {
    if (err instanceof Anthropic.APIError) {
        if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
            logger.error(`Anthropic auth/permission error: ${err.message}`);
            return new BadGatewayError('AI service is misconfigured', 'AI_MISCONFIGURED');
        }
        if (
            err instanceof Anthropic.RateLimitError ||
            err instanceof Anthropic.APIConnectionError ||
            (err.status !== undefined && err.status >= 500)
        ) {
            logger.warn(`Anthropic temporarily unavailable (${err.status ?? 'network'}): ${err.message}`);
            return new ServiceUnavailableError('AI service is busy, please try again in a moment', 'AI_UNAVAILABLE');
        }
        logger.error(`Anthropic API error ${err.status}: ${err.message}`);
        return new BadGatewayError('AI service returned an error', 'AI_ERROR');
    }

    if (err instanceof Anthropic.AnthropicError) {
        logger.warn(`Invalid structured output from model: ${err.message}`);
        return new BadGatewayError('AI returned an invalid recipe, please try again', 'AI_INVALID_OUTPUT');
    }

    return err instanceof Error ? err : new Error(String(err));
};

export const generate = async (data: RecipeRequest): Promise<RecipeResponse> => {
    let response;
    try {
        response = await client.messages.parse(
            {
                model: MODEL,
                max_tokens: MAX_OUTPUT_TOKENS,
                system: SYSTEM_PROMPT,
                messages: [{role: 'user', content: buildUserPrompt(data)}],
                output_config: {format: zodOutputFormat(recipeResponseSchema)},
            },
            {timeout: REQUEST_TIMEOUT_MS},
        );
    } catch (err) {
        throw toAppError(err);
    }

    logger.info(
        `Recipe generated: in=${response.usage.input_tokens} out=${response.usage.output_tokens} stop=${response.stop_reason}`,
    );

    if (response.stop_reason === 'refusal') {
        throw new UnprocessableError('The AI could not create a recipe from this request', 'AI_REFUSED');
    }
    if (response.stop_reason === 'max_tokens') {
        throw new BadGatewayError('AI response was cut off, please try again', 'AI_TRUNCATED');
    }
    if (!response.parsed_output) {
        throw new BadGatewayError('AI returned an empty recipe, please try again', 'AI_INVALID_OUTPUT');
    }

    return response.parsed_output;
};

type OnTextChunk = (text: string) => void;

export const generateStream = async (
    data: RecipeRequest,
    onText: OnTextChunk,
    signal?: AbortSignal,
): Promise<RecipeResponse> => {
    let stream;

    try {
        stream = client.messages.stream(
            {
                model: MODEL,
                max_tokens: MAX_OUTPUT_TOKENS,
                system: SYSTEM_PROMPT,
                messages: [
                    {
                        role: 'user',
                        content: buildUserPrompt(data),
                    },
                ],
                output_config: {
                    format: zodOutputFormat(recipeResponseSchema),
                },
            },
            {
                timeout: REQUEST_TIMEOUT_MS,
                signal
            },
        );

        stream.on('text', onText);

        const response = await stream.finalMessage();

        logger.info(
            `Recipe generated: in=${response.usage.input_tokens} out=${response.usage.output_tokens} stop=${response.stop_reason}`,
        );

        if (response.stop_reason === 'refusal') {
            throw new UnprocessableError(
                'The AI could not create a recipe from this request',
                'AI_REFUSED',
            );
        }

        if (response.stop_reason === 'max_tokens') {
            throw new BadGatewayError(
                'AI response was cut off, please try again',
                'AI_TRUNCATED',
            );
        }

        if (!response.parsed_output) {
            throw new BadGatewayError(
                'AI returned an empty recipe, please try again',
                'AI_INVALID_OUTPUT',
            );
        }

        return response.parsed_output;

    } catch (err) {
        throw toAppError(err);
    }
};

export const saveRecipe = async (userId: string, {recipeRequest, recipeResponse, image}: SaveRecipeInput) => {
    const {id: unsplashId, ...imageRest} = image ?? {};
    return Recipe.create({
        userId,
        recipeRequest,
        recipeResponse: {
            ...recipeResponse,
            image: image ? {...imageRest, unsplashId} : null,
        },
    });
}

const LIST_LIMIT = 50;

const toUnsplashImage = (image: unknown): UnsplashImageResponse | null => {
    if (!image || typeof image !== 'object') return null;
    const {unsplashId, ...rest} = image as Record<string, unknown>;
    const parsed = unsplashImageResponseSchema.safeParse({id: unsplashId, ...rest});
    return parsed.success ? parsed.data : null;
};

export const listRecipes = async (userId: string): Promise<SavedRecipeSummary[]> => {
    const docs = await Recipe.find({userId})
        .sort({createdAt: -1})
        .limit(LIST_LIMIT)
        .select(
            'recipeResponse.title recipeResponse.description recipeResponse.difficulty ' +
            'recipeResponse.servings recipeResponse.prepTimeMinutes recipeResponse.cookTimeMinutes ' +
            'recipeResponse.nutritionMacrosTotal recipeResponse.totalWeightG recipeResponse.image createdAt',
        )
        .lean();

    return docs.map(({_id, createdAt, recipeResponse: r}) => {
        const image = toUnsplashImage(r.image);
        return {
            id: _id.toString(),
            title: r.title,
            description: r.description,
            difficulty: r.difficulty,
            servings: r.servings,
            prepTimeMinutes: r.prepTimeMinutes,
            cookTimeMinutes: r.cookTimeMinutes,
            totalWeightG: r.totalWeightG || undefined,
            estimatedNutrition: {
                proteinG: r.nutritionMacrosTotal.proteinG,
                carbsG: r.nutritionMacrosTotal.carbsG,
                fatG: r.nutritionMacrosTotal.fatG,
                calories: r.nutritionMacrosTotal.calories,
            },
            image: image
                ? {url: image.urls.small, alt: image.alt_description, photographer: image.user.name}
                : null,
            createdAt: createdAt.toISOString(),
        };
    });
};

export const getRecipe = async (userId: string, id: string): Promise<SavedRecipe> => {
    if (!isValidObjectId(id)) throw new NotFoundError('Recipe not found', 'NOT_FOUND');
    const doc = await Recipe.findOne({_id: id, userId}).lean();
    if (!doc) throw new NotFoundError('Recipe not found', 'NOT_FOUND');

    const {image, ...recipe} = doc.recipeResponse;
    return {
        id: doc._id.toString(),
        createdAt: doc.createdAt.toISOString(),
        recipe: recipe as RecipeResponse,
        image: toUnsplashImage(image),
    };
};


export const getRecipesPreferences = async (userId: string): Promise<FilterOptions[]> => {
    const docs = await Recipe.find({userId})
        .sort({createdAt: -1})
        .select(
            'recipeResponse.nutritionMacrosTotal recipeResponse.servings recipeResponse.difficulty ' +
            'recipeResponse.prepTimeMinutes recipeResponse.cookTimeMinutes ' +
            'recipeRequest.preferences createdAt',
        )
        .lean();

    return docs.map(({recipeRequest: req, recipeResponse:res}) => {
        return {
            preferences: (req.preferences ?? undefined) as FilterOptions['preferences'],
            responseOptions: {
                difficulty: res.difficulty,
                servings: res.servings,
                prepTimeMinutes: res.prepTimeMinutes,
                cookTimeMinutes: res.cookTimeMinutes,
                nutritionMacrosTotal: res.nutritionMacrosTotal,
            }
        }
    })
};

const FIELD_BY_GROUP: Record<GroupKey, string> = {
    diets: 'recipeRequest.preferences.diet',
    cuisines: 'recipeRequest.preferences.cuisine',
    mealTypes: 'recipeRequest.preferences.mealType',
    ambition: 'recipeRequest.preferences.ambition',
    difficulty: 'recipeResponse.difficulty',
    spices: 'recipeRequest.preferences.spices',
    excluded: 'recipeRequest.preferences.excluded',
};

const FIELD_BY_RANGE: Record<RangeKey, string> = {
    calories: 'recipeResponse.nutritionMacrosTotal.calories',
    proteinG: 'recipeResponse.nutritionMacrosTotal.proteinG',
    carbsG: 'recipeResponse.nutritionMacrosTotal.carbsG',
    fatG: 'recipeResponse.nutritionMacrosTotal.fatG',
    cookTimeMinutes: 'recipeResponse.cookTimeMinutes',
    prepTimeMinutes: 'recipeResponse.prepTimeMinutes',
    servings: 'recipeResponse.servings',
};



export const filterSavedRecipes = async (userId:string, filters: Selected):Promise<SavedRecipeSummary[]> => {
    const {groups, ranges} = filters;
    const query: Record<string, unknown> = {userId};
    for (const key of Object.keys(FIELD_BY_GROUP) as GroupKey[]) {
        const values = groups[key];
        if (!values?.length) continue;
        query[FIELD_BY_GROUP[key]] = {$in: values};
    }

    for (const key of Object.keys(FIELD_BY_RANGE) as RangeKey[]) {
        const range = ranges[key];
        if (!range) continue;
        query[FIELD_BY_RANGE[key]] = {$gte: range.min, $lte: range.max};
    }
    const docs = await Recipe.find(query)
        .sort({createdAt: -1})
        .limit(LIST_LIMIT)
        .select(
            'recipeResponse.title recipeResponse.description recipeResponse.difficulty ' +
            'recipeResponse.servings recipeResponse.prepTimeMinutes recipeResponse.cookTimeMinutes ' +
            'recipeResponse.nutritionMacrosTotal recipeResponse.totalWeightG recipeResponse.image createdAt',
        )
        .lean();

    return docs.map(({_id, createdAt, recipeResponse: r}) => {
        const image = toUnsplashImage(r.image);
        return {
            id: _id.toString(),
            title: r.title,
            description: r.description,
            difficulty: r.difficulty,
            servings: r.servings,
            prepTimeMinutes: r.prepTimeMinutes,
            cookTimeMinutes: r.cookTimeMinutes,
            totalWeightG: r.totalWeightG || undefined,
            estimatedNutrition: {
                proteinG: r.nutritionMacrosTotal.proteinG,
                carbsG: r.nutritionMacrosTotal.carbsG,
                fatG: r.nutritionMacrosTotal.fatG,
                calories: r.nutritionMacrosTotal.calories,
            },
            image: image
                ? {url: image.urls.small, alt: image.alt_description, photographer: image.user.name}
                : null,
            createdAt: createdAt.toISOString(),
        };
    });
}

export const generatePreviews = async (data: RecipeRequest): Promise<RecipePreviewsResponse> => {
    let response;
    try {
        response = await client.messages.parse(
            {
                model: MODEL,
                max_tokens: MAX_OUTPUT_TOKENS,
                system: ASK_RECIPE_PREVIEWS,
                messages: [{role: 'user', content: buildUserPrompt(data)}],
                output_config: {format: zodOutputFormat(shortPreviewsListSchema)},
            },
            {timeout: REQUEST_TIMEOUT_MS},
        );
    } catch (err) {
        throw toAppError(err);
    }

    logger.info(
        `Recipe previews generated: in=${response.usage.input_tokens} out=${response.usage.output_tokens} stop=${response.stop_reason}`,
    );

    if (response.stop_reason === 'refusal') {
        throw new UnprocessableError('The AI could not create a recipe from this request', 'AI_REFUSED');
    }
    if (response.stop_reason === 'max_tokens') {
        throw new BadGatewayError('AI response was cut off, please try again', 'AI_TRUNCATED');
    }
    if (!response.parsed_output) {
        throw new BadGatewayError('AI returned an empty recipe, please try again', 'AI_INVALID_OUTPUT');
    }

    const recipePreviews = await Promise.all(
        response.parsed_output.recipePreviews.map(async (preview) => {
            try {
                return {...preview, image: (await searchRecipeImage(preview.imageSearchQuery)) ?? null};
            } catch (err) {
                logger.warn(`Preview image search failed: ${err}`);
                return {...preview, image: null};
            }
        }),
    );

    return {recipePreviews};
};

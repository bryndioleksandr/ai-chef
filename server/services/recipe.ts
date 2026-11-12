import {Anthropic} from '@anthropic-ai/sdk';
import {zodOutputFormat} from '@anthropic-ai/sdk/helpers/zod';
import type {RecipeRequest, RecipeResponse, SaveRecipeInput} from '@ai-chef/shared';
import {recipeResponseSchema} from '@ai-chef/shared';
import {client} from '../config/anthropic';
import {logger} from '../utils';
import {BadGatewayError,ServiceUnavailableError, UnprocessableError} from '../utils/AppError';
import {buildUserPrompt, SYSTEM_PROMPT} from './recipe-prompt';
import {Recipe} from "../models/recipe";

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
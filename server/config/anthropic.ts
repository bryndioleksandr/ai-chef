import {Anthropic} from "@anthropic-ai/sdk";
import {env} from "./env";
import {logger} from "../utils";
import {BadGatewayError, ServiceUnavailableError} from "../utils/AppError";

export const client = new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY
});

/**
 * Translate anything thrown by the Anthropic SDK into an AppError the client can safely see.
 * Order matters: APIError extends AnthropicError, so the specific check goes first.
 */
export const toAppError = (err: unknown): Error => {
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
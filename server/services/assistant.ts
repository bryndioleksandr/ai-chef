import type {AssistantChatRequest, RecipeResponse} from "@ai-chef/shared";
import {client, toAppError} from "../config/anthropic";
import {logger} from "../utils";
import {BadGatewayError, UnprocessableError} from "../utils/AppError";
import {getRecipe} from "./recipe";
import {ASSISTANT_SYSTEM_PROMPT} from "./assistant-prompt";

const MODEL = 'claude-haiku-5-5';
const MAX_OUTPUT_TOKENS = 2000;
const REQUEST_TIMEOUT_MS = 30_000;

export const askAssistantChat = async (data: AssistantChatRequest, userId: string): Promise<string> => {
    const {context, messages} = data;
    const recipe: RecipeResponse = context.type === 'savedRecipe'
        ? (await getRecipe(userId, context.id)).recipe
        : context.recipe;

    let response;
    try {
        response = await client.messages.create(
            {
                model: MODEL,
                max_tokens: MAX_OUTPUT_TOKENS,
                system: [
                    {type: 'text', text: ASSISTANT_SYSTEM_PROMPT},
                    {type: 'text', text: `<recipe>\n${JSON.stringify(recipe)}\n</recipe>`},
                ],
                messages,
            },
            {timeout: REQUEST_TIMEOUT_MS},
        );
    } catch (err) {
        throw toAppError(err);
    }

    logger.info(
        `Assistant reply: in=${response.usage.input_tokens} out=${response.usage.output_tokens} stop=${response.stop_reason}`,
    );

    if (response.stop_reason === 'refusal') {
        throw new UnprocessableError('The assistant could not answer this', 'AI_REFUSED');
    }

    const reply = response.content
        .flatMap((block) => (block.type === 'text' ? [block.text] : []))
        .join('')
        .trim();

    if (!reply) {
        throw new BadGatewayError('AI returned an empty answer, please try again', 'AI_EMPTY_OUTPUT');
    }

    return reply;
};

import {Anthropic} from "@anthropic-ai/sdk";
import {env} from "./env";

export const client = new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY
});
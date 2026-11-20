import {type AssistantChatRequest, type AssistantChatResponse, assistantChatResponseSchema} from "@ai-chef/shared";
import {api} from "./client.ts";

export const assistantApi = {
    chat: async(data: AssistantChatRequest, signal?: AbortSignal) => {
        const res = await api.post<AssistantChatResponse>('/assistant/chat', data, {signal});
        const parsed = assistantChatResponseSchema.safeParse(res.data);
        if (!parsed.success) throw new Error('Server returned an invalid assistant reply');
        return parsed.data.reply;
    }
}
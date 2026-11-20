import type {Request, Response} from 'express';
import type {AssistantChatRequest, AssistantChatResponse} from '@ai-chef/shared';
import {askAssistantChat} from '../services/assistant';

export const chat = async (req: Request, res: Response<AssistantChatResponse>) => {
    const reply = await askAssistantChat(req.body as AssistantChatRequest, req.user!.id);
    res.status(200).json({reply});
};

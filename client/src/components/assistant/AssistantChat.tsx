import {useEffect, useRef, useState, type FormEvent} from "react";
import type {ContextType} from "@ai-chef/shared";
import {FormField} from "../FormField.tsx";
import {Loader2, RotateCw, Send, X} from 'lucide-react';
import {assistantApi} from "../../api/assistant.ts";
import {parseApiError} from "../../helpers/errors.ts";

interface MessageType {
    content: string,
    role: 'assistant' | 'user',
}

interface AssistantChatProps {
    context: ContextType;
    onClose: () => void;
}

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 1000;

const toRequestWindow = (history: MessageType[]): MessageType[] => {
    const window = history.slice(-MAX_MESSAGES);
    const firstUser = window.findIndex(message => message.role === 'user');
    return firstUser === -1 ? [] : window.slice(firstUser);
};

export const AssistantChat = ({context, onClose}: AssistantChatProps) => {
    const [messages, setMessages] = useState<MessageType[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);
    const bottomRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({block: 'end'});
    }, [messages, isLoading, error]);

    useEffect(() => {
        return () => abortControllerRef.current?.abort();
    }, []);

    const requestReply = async (history: MessageType[]) => {
        setIsLoading(true);
        setError(null);
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
            const reply = await assistantApi.chat(
                {messages: toRequestWindow(history), context},
                controller.signal,
            );
            setMessages(prev => [...prev, {role: 'assistant', content: reply}]);
        } catch (err) {
            if (controller.signal.aborted) return;
            setError(parseApiError(err).message);
        } finally {
            setIsLoading(false);
            if (abortControllerRef.current === controller) abortControllerRef.current = null;
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const text = input.trim();
        if (!text || isLoading) return;

        const next: MessageType[] = [...messages, {role: 'user', content: text}];
        setMessages(next);
        setInput('');
        void requestReply(next);
    };

    const handleRetry = () => {
        if (isLoading) return;
        void requestReply(messages);
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-row items-center">
                <span className="font-semibold">AI live assistant</span>
                <button type="button" aria-label="Close assistant" className="ml-auto" onClick={onClose}>
                    <X size={18}/>
                </button>
            </div>

            <div className="flex max-h-72 min-h-24 flex-col gap-3 overflow-y-auto" aria-live="polite">
                {messages.length === 0 && (
                    <p className="text-sm text-neutral">
                        Ask anything about this recipe: steps, substitutions, timing, storage...
                    </p>
                )}
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl border px-3 py-2 text-sm ${
                                message.role === 'user'
                                    ? 'rounded-br-sm border-white/20 bg-bg-lighter text-text'
                                    : 'rounded-bl-sm border-white/10 bg-bg-darker/60 text-text'
                            }`}
                        >
                            {message.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-bg-darker/60 px-3 py-2">
                            <Loader2 size={16} className="animate-spin" aria-label="Assistant is typing"/>
                        </div>
                    </div>
                )}
                {error && (
                    <div role="alert" className="flex items-center gap-2 text-sm text-red-400">
                        <span>{error}</span>
                        <button type="button" onClick={handleRetry} disabled={isLoading}
                                className="flex items-center gap-1 underline disabled:opacity-50">
                            <RotateCw size={14}/> Retry
                        </button>
                    </div>
                )}
                <div ref={bottomRef}/>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-row items-center gap-2">
                <div className="flex-1">
                    <FormField
                        label="Ask AI"
                        name="assistant-question"
                        value={input}
                        maxLength={MAX_MESSAGE_CHARS}
                        autoComplete="off"
                        disabled={isLoading}
                        onChange={(e) => setInput(e.target.value)}
                    />
                </div>
                <button type="submit" aria-label="Send message" disabled={isLoading || !input.trim()}
                        className="rounded-lg p-2 disabled:opacity-40">
                    <Send size={20}/>
                </button>
            </form>

            <p className="text-xs text-neutral">
                AI can make mistakes. Always check ingredient labels for allergens and ask a professional about medical needs.
            </p>
        </div>
    );
};

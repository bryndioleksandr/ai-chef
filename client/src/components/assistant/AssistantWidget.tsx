import {useState} from "react";
import {MessageCircle, X} from "lucide-react";
import type {ContextType} from "@ai-chef/shared";
import {useSelector} from "../../store/store.ts";
import {AssistantChat} from "./AssistantChat.tsx";

interface AssistantWidgetProps {
    context: ContextType;
}

export const AssistantWidget = ({context}: AssistantWidgetProps) => {
    const user = useSelector(state => state.user.user);
    const [open, setOpen] = useState(false);

    if (!user) return null;

    return (
        <>
            <div
                className={`fixed bottom-20 right-4 z-50 max-h-[70vh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-white/20 bg-bg p-3 shadow-xl ${open ? '' : 'hidden'}`}
            >
                <AssistantChat context={context} onClose={() => setOpen(false)}/>
            </div>

            <button
                type="button"
                aria-label={open ? 'Close assistant' : 'Open assistant'}
                aria-expanded={open}
                onClick={() => setOpen(prev => !prev)}
                className="fixed bottom-4 right-4 z-50 rounded-full border border-white/20 bg-bg p-3 text-text shadow-xl transition hover:-translate-y-0.5 hover:border-text/60"
            >
                {open ? <X size={22}/> : <MessageCircle size={22}/>}
            </button>
        </>
    );
};

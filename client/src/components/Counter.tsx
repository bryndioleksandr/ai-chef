import {Minus, Plus} from "lucide-react";

interface CounterProps {
    value: number;
    min?: number;
    max?: number;
    onChange: (v: number) => void;
}

const buttonClass =
    "flex h-9 w-9 items-center justify-center rounded-full border border-gray-600 text-neutral " +
    "transition-colors hover:border-text/60 hover:bg-text/10 hover:text-text " +
    "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-600 disabled:hover:bg-transparent disabled:hover:text-neutral";

export const Counter = ({value, min = 1, max = 12, onChange}: CounterProps) => {
    return (
        <div className="flex flex-row items-center gap-3">
            <button
                type="button"
                aria-label="Decrease"
                disabled={value <= min}
                onClick={() => onChange(value - 1)}
                className={buttonClass}
            >
                <Minus size={16}/>
            </button>
            <span aria-live="polite" className="min-w-8 text-center text-lg font-semibold tabular-nums">{value}</span>
            <button
                type="button"
                aria-label="Increase"
                disabled={value >= max}
                onClick={() => onChange(value + 1)}
                className={buttonClass}
            >
                <Plus size={16}/>
            </button>
        </div>
    );
};

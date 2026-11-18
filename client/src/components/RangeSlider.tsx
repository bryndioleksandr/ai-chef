export interface RangeValue {
    min: number;
    max: number;
}

interface RangeSliderProps {
    label: string;
    min: number;
    max: number;
    value: RangeValue;
    onChange: (next: RangeValue) => void;
    step?: number;
    unit?: string;
    className?: string;
}

const thumbClasses = `
    pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent
    [&::-webkit-slider-thumb]:pointer-events-auto
    [&::-webkit-slider-thumb]:size-4
    [&::-webkit-slider-thumb]:appearance-none
    [&::-webkit-slider-thumb]:rounded-full
    [&::-webkit-slider-thumb]:border-2
    [&::-webkit-slider-thumb]:border-text
    [&::-webkit-slider-thumb]:bg-bg
    [&::-webkit-slider-thumb]:cursor-grab
    [&::-moz-range-thumb]:pointer-events-auto
    [&::-moz-range-thumb]:size-4
    [&::-moz-range-thumb]:rounded-full
    [&::-moz-range-thumb]:border-2
    [&::-moz-range-thumb]:border-text
    [&::-moz-range-thumb]:bg-bg
    [&::-moz-range-thumb]:cursor-grab
    focus-visible:[&::-webkit-slider-thumb]:ring-2
    focus-visible:[&::-webkit-slider-thumb]:ring-text/50
`;

export const RangeSlider = ({label, min, max, value, onChange, step = 1, unit = '', className = ''}: RangeSliderProps) => {
    const suffix = unit ? ` ${unit}` : '';

    if (min >= max) {
        return (
            <div className={`flex flex-col gap-1 ${className}`}>
                <span className="text-sm font-semibold">{label}</span>
                <span className="text-sm text-neutral">{min}{suffix}</span>
            </div>
        );
    }

    const low = Math.min(Math.max(value.min, min), max);
    const high = Math.max(Math.min(value.max, max), min);

    const toPercent = (n: number) => ((n - min) / (max - min)) * 100;

    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">{label}</span>
                <span className="text-sm text-neutral">{low} – {high}{suffix}</span>
            </div>

            <div className="relative h-5">
                <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-bg-lighter"/>
                <div
                    className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-text"
                    style={{left: `${toPercent(low)}%`, width: `${toPercent(high) - toPercent(low)}%`}}
                />

                <input
                    type="range"
                    aria-label={`${label}, minimum`}
                    min={min}
                    max={max}
                    step={step}
                    value={low}
                    onChange={(e) => onChange({min: Math.min(Number(e.target.value), high), max: high})}
                    className={thumbClasses}
                />
                <input
                    type="range"
                    aria-label={`${label}, maximum`}
                    min={min}
                    max={max}
                    step={step}
                    value={high}
                    onChange={(e) => onChange({min: low, max: Math.max(Number(e.target.value), low)})}
                    className={thumbClasses}
                />
            </div>

            <div className="flex justify-between text-xs text-neutral">
                <span>{min}{suffix}</span>
                <span>{max}{suffix}</span>
            </div>
        </div>
    );
};

import {Chip} from "./Chip.tsx";

export interface ChipOption<T extends string> {
    value: T;
    label: string;
}

interface ChipGroupProps<T extends string> {
    options: ChipOption<T>[];
    selectedValues: T[];
    onChange: (selected: T[]) => void;
    manyOptions?: boolean;
    className?: string;
}

export function ChipGroup<T extends string>({
                                                options,
                                                selectedValues,
                                                onChange,
                                                manyOptions = false,
                                                className = ''
                                            }: ChipGroupProps<T>) {
    const handleToggle = (value: T) => {
        if (selectedValues.includes(value)) onChange(selectedValues.filter(item => item !== value));
        else if (!manyOptions) onChange([value]);
        else onChange([...selectedValues, value]);
    };

    return (
        <div className={`flex flex-wrap gap-2 ${className}`}>
            {options.map(({value, label}) => (
                <Chip
                    key={value}
                    label={label}
                    selected={selectedValues.includes(value)}
                    onClick={() => handleToggle(value)}
                />
            ))}
        </div>
    );
}

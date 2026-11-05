import React from 'react';
import {ChevronDown} from "lucide-react";

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string;
    options: {
        label: string;
        value: string;
    }[];
}

export const FormSelect = ({
                               label,
                               error,
                               name,
                               options,
                               ...props
                           }: FormSelectProps) => {
    return (
        <div className="flex flex-col gap-1">
            <div className="relative w-full">
                <select
                    id={name}
                    name={name}
                    className={`peer w-full appearance-none rounded-lg border bg-transparent px-3 pt-5 pb-2 pr-10 focus:outline-none ${
                        error
                            ? 'border-red-500'
                            : 'border-gray-600 focus:border-custom-text'
                    }`}
                    {...props}
                >
                    {options.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <label
                    htmlFor={name}
                    className="absolute left-3 top-1 origin-[0] scale-75 text-sm text-gray-400"
                >
                    {label}
                </label>

                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <ChevronDown size={18} />
                </span>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
    );
};
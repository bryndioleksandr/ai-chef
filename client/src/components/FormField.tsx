import React from 'react';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export const FormField = ({ label, error, name, ...props }: FormFieldProps) => {
    return (
        <div className="flex flex-col gap-1">
            <div className="relative w-full">
                <input
                    id={name}
                    name={name}
                    placeholder=" "
                    className={`peer w-full rounded-lg border bg-transparent px-3 pt-5 pb-2 focus:outline-none ${
                        error ? 'border-red-500' : 'border-gray-600 focus:border-custom-text'
                    }`}
                    {...props}
                />
                <label
                    htmlFor={name}
                    className="pointer-events-none absolute left-3 top-4 origin-[0] -translate-y-3 scale-75 text-sm text-gray-400 duration-200
            peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100
            peer-focus:-translate-y-3 peer-focus:scale-75 peer-focus:text-custom-text"
                >
                    {label}
                </label>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
    );
};
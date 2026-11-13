const SIZES = {
    sm: 'size-4',
    md: 'size-8',
    lg: 'size-12',
} as const;

interface SpinnerProps {
    size?: keyof typeof SIZES;
    label?: string;
    showLabel?: boolean;
    className?: string;
}

export const Spinner = ({size = 'md', label = 'Loading', showLabel = false, className = ''}: SpinnerProps) => (
    <span role="status" className={`inline-flex flex-col items-center gap-3 text-text ${className}`}>
        <svg className={`${SIZES[size]} animate-spin`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3"/>
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        </svg>
        <span className={showLabel ? 'text-sm text-neutral' : 'sr-only'}>{label}</span>
    </span>
);

export const PageSpinner = ({label = 'Loading'}: { label?: string }) => (
    <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" label={label} showLabel/>
    </div>
);

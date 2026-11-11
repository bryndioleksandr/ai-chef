interface SkeletonProps {
    className?: string;
}

export const Skeleton = ({className = ''}: SkeletonProps) => {
    return (
        <div className={`animate-pulse bg-neutral-200 rounded-md ${className}`} />
    );
};
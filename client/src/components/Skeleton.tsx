interface SkeletonProps {
    className?: string;
}

export const Skeleton = ({className = ''}: SkeletonProps) => {
    return (
        <div className={`animate-pulse bg-bg-lighter/60 rounded-md ${className}`} />
    );
};
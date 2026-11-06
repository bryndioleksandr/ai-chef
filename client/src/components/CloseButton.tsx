import {X} from 'lucide-react';
import {motion} from 'motion/react';

interface CloseButtonProps {
    onClick: () => void;
    label: string;
    size?: number;
    className?: string;
}

export const CloseButton = ({onClick, label, size = 16, className = ''}: CloseButtonProps) => {
    return (
        <motion.button
            type="button"
            aria-label={label}
            onClick={onClick}
            whileHover={{rotate: 90, scale: 1.15}}
            whileTap={{scale: 0.85}}
            transition={{type: 'spring', stiffness: 400, damping: 20}}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-neutral
                        hover:bg-text/15 hover:text-text focus-visible:outline-2 focus-visible:outline-text ${className}`}
        >
            <X size={size}/>
        </motion.button>
    );
};

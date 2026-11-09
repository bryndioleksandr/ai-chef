import { motion } from "motion/react";

interface ChipProps {
    label:string;
    selected: boolean;
    onClick?: () => void;
    isInteractive?: boolean;
}

export const Chip = ({label, selected=false, onClick, isInteractive=true}:ChipProps) => {
    if (!isInteractive) {
        return (
            <div
                className={`
          select-none rounded-2xl border px-3 py-2
          text-sm font-medium
          ${selected
                    ? 'border-text bg-text/15 text-text'
                    : 'border-gray-600 text-neutral'
                }
        `}
            >
                {label}
            </div>
        );
    }

    return (
        <motion.button
            type="button"
            onClick={onClick}
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`
        cursor-pointer select-none rounded-2xl border px-3 py-2
        text-sm font-medium transition-colors duration-200
        ${
                selected
                    ? 'border-text bg-text/15 text-text hover:bg-text/20'
                    : 'border-gray-600 text-neutral hover:border-text/60 hover:bg-text/5 hover:text-text'
            }
      `}
        >
            {label}
        </motion.button>
    );
}
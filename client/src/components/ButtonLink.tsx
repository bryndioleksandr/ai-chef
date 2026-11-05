import {motion} from "motion/react";
import {useNavigate} from "react-router-dom";
import React from "react";

const itemVariants = {
    hidden: {
        opacity: 0,
        y: 20,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: 'easeOut' as const,
        },
    },
};

type IconPosition = 'left' | 'right';

interface ButtonProps {
    buttonText: string;
    buttonLink?: string;
    className?: string;
    onClick?: () => void;
    icon?: React.ReactNode;
    iconPosition?: IconPosition;
}

export const ButtonLink = ({
                               buttonText,
                               buttonLink,
                               onClick,
                               icon,
                               iconPosition = 'right',
                               className = ''
                           }: ButtonProps) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) {
            onClick();
            return;
        }

        if (buttonLink) {
            navigate(buttonLink);
        }
    };

    return (
        <motion.button
            variants={itemVariants}
            whileHover={{ scale: 1.07, y: -3 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-1 px-4 py-3 rounded-xl border border-white/20 shadow-xl text-text bg-bg font-medium ${className}`}
            onClick={handleClick}
        >
            {icon && iconPosition === 'left' && icon}

            <span>{buttonText}</span>

            {icon && iconPosition === 'right' && icon}
        </motion.button>
    );
};
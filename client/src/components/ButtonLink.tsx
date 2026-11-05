import {motion} from "motion/react";
import {useNavigate} from "react-router-dom";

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

interface ButtonProps {
    buttonText:string;
    buttonLink:string;
    className?: string;
}

export const ButtonLink = ({buttonText, buttonLink, className}:ButtonProps) => {
    const navigate = useNavigate();
    return (
        <motion.button
            variants={itemVariants}
            whileHover={{
                scale: 1.07,
                y: -3,
            }}
            whileTap={{
                scale: 0.95,
            }}
            className={`px-6 py-3 rounded-xl border border-white/20 shadow-xl text-text bg-bg font-medium ${className}`}
            onClick={() => navigate(buttonLink)}
        >
            {buttonText}
            <span className="ml-2">→</span>
        </motion.button>
    )
}
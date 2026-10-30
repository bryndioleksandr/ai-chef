
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export interface BannerProps {
    label?: string;
    buttonText?: string;
    buttonLink?: string;
    img: string;
}

interface Props extends BannerProps {
    isActive?: boolean;
}

const bannerVariants = {
    hidden: {
        opacity: 0,
        y: 20,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            staggerChildren: 0.2,
        },
    },
};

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

export const Banner = ({
                           label,
                           buttonText,
                           buttonLink,
                           img,
                           isActive = true,
                       }: Props) => {
    const navigate = useNavigate();

    return (
        <motion.div
            className="relative rounded-3xl shadow-2xl h-100 overflow-hidden"
            variants={bannerVariants}
            initial="hidden"
            animate={isActive ? 'visible' : 'hidden'}
        >
            <motion.img
                src={img}
                alt="Banner illustration"
                className="absolute inset-0 w-full h-full object-cover z-0"
                initial={{ scale: 1.15 }}
                animate={{ scale: isActive ? 1 : 1.15 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
            />

            <div className="absolute inset-0 z-10 bg-linear-to-r from-black/80 via-black/40 to-transparent" />

            {label && (
                <motion.div
                    variants={itemVariants}
                    className="absolute z-20 top-6 left-6 bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl text-white text-lg font-bold shadow-lg"
                >
                    {label}
                </motion.div>
            )}

            {buttonText && buttonLink && (
                <motion.button
                    variants={itemVariants}
                    whileHover={{
                        scale: 1.07,
                        y: -3,
                    }}
                    whileTap={{
                        scale: 0.95,
                    }}
                    className="absolute z-20 bottom-10 right-10 px-6 py-3 rounded-xl border border-white/20 shadow-xl text-text bg-bg font-medium"
                    onClick={() => navigate(buttonLink)}
                >
                    {buttonText}
                    <span className="ml-2">→</span>
                </motion.button>
            )}
        </motion.div>
    );
};

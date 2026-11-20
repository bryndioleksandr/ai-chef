import rateLimit from "express-rate-limit";

export const aiMinuteLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'RATE_LIMIT',
                message: 'AI request limit per minute exceeded. Try again later.',
            }
        });
    },
});

export const aiHourLimiter = rateLimit({
    windowMs: 60 * 1000 * 60,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'RATE_LIMIT',
                message: 'AI request limit per hour exceeded. Try again later.',
            }
        });
    },
});

export const aiDailyLimiter = rateLimit({
    windowMs: 60 * 1000 * 60 * 24,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'RATE_LIMIT',
                message: 'AI request limit per day exceeded. Try again later.',
            }
        });
    },
});

export const assistantMinuteLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'RATE_LIMIT',
                message: 'Too many messages per minute. Try again later.',
            }
        });
    },
});

export const assistantHourLimiter = rateLimit({
    windowMs: 60 * 1000 * 60,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'RATE_LIMIT',
                message: 'Too many messages per hour. Try again later.',
            }
        });
    },
});

export const loginMinuteLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: 'RATE_LIMIT',
                message: 'Login tries limit exceeded. Try again later.',
            }
        });
    },
})


// src/config/env.ts
import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    DB_URL: z.string().min(1),
    PORT: z.coerce.number().default(5501),
    DB_NAME: z.string().min(1).default('ai-chef'),
    ALLOWED_ORIGINS: z.string(),
    ACCESS_TOKEN_SECRET: z.string().min(5),
    REFRESH_TOKEN_SECRET: z.string().min(5),
    JWT_SECRET: z.string().min(5),
    ANTHROPIC_API_KEY: z.string().min(5),
    UNSPLASH_ACCESS_KEY: z.string().min(5),
    UNSPLASH_SECRET_KEY: z.string().min(5),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
    console.error('Invalid env vars:', z.treeifyError(parsed.error));
    process.exit(1);
}

export const env = parsed.data;
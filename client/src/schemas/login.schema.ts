import { z } from 'zod';

export const loginSchema = z
    .object({
        usernameOrEmail: z
            .string()
            .trim()
            .min(3, 'At least 3 characters')
            .max(254, 'Too long'),
        password: z.string().min(8, 'At least 8 characters'),
    });

export type LoginData = z.infer<typeof loginSchema>;
import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().trim().min(1),
    surname: z.string().trim().min(1),
    username: z.string().trim().min(3).max(20),
    email: z.email(),
    password: z.string().min(8),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    usernameOrEmail: z.string().trim().min(3).max(254),
    password: z.string().min(8),
});

export type LoginInput = z.infer<typeof loginSchema>;
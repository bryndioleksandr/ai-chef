import { z } from 'zod';

export const registerSchema = z
    .object({
        name: z.string().trim().min(1, 'Name is required'),
        surname: z.string().trim().min(1, 'Surname is required'),
        username: z
            .string()
            .trim()
            .min(3, 'At least 3 characters')
            .max(20, 'At most 20 characters')
            .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers and _'),
        email: z.email('Invalid email'),
        password: z.string().min(8, 'At least 8 characters'),
        confirmPassword: z.string().min(1, 'Confirm your password'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

export type RegisterData = z.infer<typeof registerSchema>;
import { z } from 'zod';

export const accessTokenSchema = z.object({
    id: z.string(),
    usernameOrEmail: z.string(),
    role: z.enum(['admin', 'user']),
});

export type AccessTokenPayload = z.infer<typeof accessTokenSchema>;
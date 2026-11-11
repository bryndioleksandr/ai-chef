import {z} from 'zod';

export const unsplashImageResponseSchema = z.object({
    id: z.string(),
    urls: z.object({
        regular: z.string(),
        small: z.string(),
    }),
    alt_description: z.string().nullable(),
    user: z.object({
        name: z.string(),
        links: z.object({
            html: z.string()
        })
    }),
    links: z.object({
        html: z.string()
    }),
})

export type UnsplashImageResponse = z.infer<typeof unsplashImageResponseSchema>;
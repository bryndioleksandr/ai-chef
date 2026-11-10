import axios from 'axios';
import {z} from 'zod';

export interface ApiError {
    code: string;
    message: string;
    status?: number;
}

export const serverErrorSchema = z.object({
    error: z.object({
        code: z.string(),
        message: z.string(),
    }),
});

export const parseApiError = (error: unknown): ApiError => {
    if (axios.isAxiosError(error)) {
        if (!error.response) {
            return {code: 'NETWORK_ERROR', message: 'Cannot reach the server. Check your connection.'};
        }

        const {status, data} = error.response;
        const parsed = serverErrorSchema.safeParse(data);
        if (parsed.success) {
            return {...parsed.data.error, status};
        }

        return {code: 'UNEXPECTED_RESPONSE', message: 'Something went wrong. Try again later.', status};
    }

    return {code: 'UNKNOWN', message: 'Something went wrong.'};
};

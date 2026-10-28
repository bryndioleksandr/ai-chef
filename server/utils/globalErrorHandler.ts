import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { Error as MongooseError } from 'mongoose';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { AppError } from './AppError';
import { logger } from './logger';

interface NormalizedError {
    status: number;
    code: string;
    message: string;
    details?: unknown;
}

export function normalizeError(err: unknown): NormalizedError {
    if (err instanceof AppError) {
        return { status: err.statusCode, code: err.code ?? 'APP_ERROR', message: err.message };
    }

    if (err instanceof ZodError) {
        return {
            status: 400,
            code: 'VALIDATION_ERROR',
            message: 'Invalid data',
            details: err.flatten().fieldErrors,
        };
    }

    if (err instanceof MongooseError.ValidationError) {
        return {
            status: 400,
            code: 'VALIDATION_ERROR',
            message: 'Invalid data',
            details: Object.fromEntries(
                Object.entries(err.errors).map(([field, e]) => [field, e.message]),
            ),
        };
    }

    if (err instanceof MongooseError.CastError) {
        return { status: 400, code: 'INVALID_ID', message: `Invalid value for ${err.path}` };
    }

    if (typeof err === 'object' && err !== null && (err as any).code === 11000) {
        return { status: 409, code: 'DUPLICATE', message: 'Resource already exists' };
    }

    if (err instanceof TokenExpiredError) {
        return { status: 401, code: 'TOKEN_EXPIRED', message: 'Token expired' };
    }
    if (err instanceof JsonWebTokenError) {
        return { status: 401, code: 'INVALID_TOKEN', message: 'Invalid token' };
    }

    if (typeof err === 'object' && err !== null && (err as any).type === 'entity.parse.failed') {
        return { status: 400, code: 'INVALID_JSON', message: 'Malformed JSON body' };
    }

    return { status: 500, code: 'INTERNAL_ERROR', message: 'Internal server error' };
}

export const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const { status, code, message, details } = normalizeError(err);

    const logLine = `[${req.method}] ${req.originalUrl} - ${status} ${code}: ${err?.message ?? err}`;
    if (status >= 500) {
        logger.error(`${logLine}\n${err?.stack ?? ''}`);
    } else {
        logger.warn(logLine);
    }

    res.status(status).json({
        error: {
            code,
            message,
            ...(details !== undefined && { details }),
        },
        ...(process.env.NODE_ENV === 'development' && { stack: err?.stack }),
    });
};
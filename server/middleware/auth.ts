import type {NextFunction, Request, Response} from "express";
import {ForbiddenError, UnauthorizedError} from "../utils/AppError";
import jwt from 'jsonwebtoken'
import {env} from "../config/env";
import {accessTokenSchema} from '../schemas/token';

export const validateToken = (req: Request, _res: Response, next: NextFunction) => {
    const token: unknown = req.cookies?.accessToken;
    if (typeof token !== "string" || !token) {
        throw new UnauthorizedError();
    }

    try {
        const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
            algorithms: ["HS256"],
        });
        const result = accessTokenSchema.safeParse(decoded);
        if (!result.success) throw new UnauthorizedError();

        req.user = result.data;
    } catch {
        throw new UnauthorizedError();
    }

    next();
}

export const isAdmin = (req: Request, _res: Response, next: NextFunction) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        throw new ForbiddenError('Access denied. Admins only');
    }
};

import {Request, Response} from 'express';
import * as authService from '../services/auth';
import {UnauthorizedError} from "../utils/AppError";
import jwt from "jsonwebtoken";
import {env} from "../config/env";
import {accessTokenSchema, AccessTokenPayload} from "../schemas/token";
import {User} from "../models/user";
import {createAccessToken, createRefreshToken, cookieOptions} from "../config/auth";

const handleCookiesCleanSet = async (res: Response, payload:AccessTokenPayload) => {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    const accessToken = createAccessToken(payload);
    const refreshToken = createRefreshToken(payload);
    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
}

export const register = async (req: Request, res: Response) => {
    const user = await authService.register(req.body);
    await handleCookiesCleanSet(res, {id: user.id, usernameOrEmail: user.username || user.email, role: user.role})
    res.status(201).json({user});
};
``
export const login = async (req: Request, res: Response) => {
    const user = await authService.login(req.body);
    await handleCookiesCleanSet(res, {id: user.id, usernameOrEmail: user.username || user.email, role: user.role})
    res.status(200).json({user});
};

export const me = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const user = await authService.me(req.user.id);
    res.status(200).json({user});
};

export const logout = async (_req: Request, res: Response) => {
    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', {...cookieOptions, maxAge: 0});
    res.status(200).json({msg: 'Logout completed'});
}

export const refreshToken = async (req: Request, res: Response) => {
    const token: unknown = req.cookies?.refreshToken;
    try {
        if (typeof token !== 'string' || !token) throw new UnauthorizedError();
        const decoded = jwt.verify(token, env.REFRESH_TOKEN_SECRET, {algorithms: ['HS256']});
        const result = accessTokenSchema.safeParse(decoded);
        if (!result.success) throw new UnauthorizedError();

        const user = await authService.me(result.data.id);
        const accessToken = createAccessToken({
            id: user.id,
            role: user.role,
            usernameOrEmail: user.username || user.email,
        });
        res.cookie('accessToken', accessToken, cookieOptions);
        res.status(200).json({user});
    } catch {
        res.clearCookie('accessToken', cookieOptions);
        res.clearCookie('refreshToken', cookieOptions);
        throw new UnauthorizedError('Session expired, please login again');
    }
};

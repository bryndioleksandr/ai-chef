import {Request, Response} from 'express';
import * as authService from '../services/auth';
import {NotFoundError, UnauthorizedError} from "../utils/AppError";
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

// req.user is set by the validateToken middleware, so the id comes from the verified cookie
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
    const refreshToken: string = req.cookies.refreshToken;
    if (!refreshToken) throw new UnauthorizedError();
    try {
        const decoded = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET);
        const result = accessTokenSchema.safeParse(decoded);
        if (!result.success) {
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');
            throw new UnauthorizedError('Refresh token is out of date; please login again');
        }
        const user = await User.findById(result.data.id);
        if (!user) throw new NotFoundError();
        const payload = {id: user.id, role: user.role, usernameOrEmail: user.username || user.email};

        const accessToken = createAccessToken(payload);
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');
        res.cookie('accessToken', accessToken, cookieOptions);
        res.cookie('refreshToken', refreshToken, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
    } catch {
        throw new UnauthorizedError();
    }


}
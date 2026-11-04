import jwt from "jsonwebtoken";
import {env} from "./env";
import type {AccessTokenPayload} from '../schemas/token'
import { CookieOptions } from "express";

const isProduction = env.NODE_ENV === 'production';

export const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    domain: isProduction ? '.dymohit.com.ua' : undefined,
    sameSite: isProduction ? 'lax' : 'lax',
    path: '/',
    maxAge: 15 * 60 * 1000,
};


export const createAccessToken = (payload: AccessTokenPayload) => {
    return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {expiresIn: '15m'})
}

export const createRefreshToken = (payload: AccessTokenPayload) => {
    return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {expiresIn: '7d'})
}
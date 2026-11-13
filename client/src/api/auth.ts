import {api} from './client.ts'
import type {RegisterData} from "../schemas/register.schema.ts";
import type {LoginData} from "../schemas/login.schema.ts";
import {isAxiosError} from "axios";

export interface User {
    id: string;
    email: string;
    username: string;
    name:string;
    surname: string;
    role: string;
}

export const authApi = {
    register: async (data: RegisterData) => {
        const res = await api.post<{ user: User }>('/auth/register', data);
        return res.data;
    },
    login: async (data: LoginData) => {
        const res = await api.post<{ user: User }>('/auth/login', data);
        return res.data;
    },
    me: async () => {
        const res = await api.get<{ user: User }>('/auth/me');
        return res.data;
    },
    bootstrap: async (): Promise<User | null> => {
        try {
            return (await api.get<{user: User}>('/auth/me')).data.user;
        } catch (e) {
            if (!isAxiosError(e) || e.response?.status !== 401) throw e;
        }
        try {
            return (await api.post<{user: User}>('/auth/refresh')).data.user;
        } catch {
            return null;
        }
    },
}
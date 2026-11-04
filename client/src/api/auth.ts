import {api} from './client.ts'
import type {RegisterData} from "../schemas/register.schema.ts";
import type {LoginData} from "../schemas/login.schema.ts";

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
        const res = await api.post<{ user: User, accessToken: string }>('/auth/register', data);
        return res.data;
    },
    login: async (data: LoginData) => {
        const res = await api.post<{ user: User, accessToken: string }>('/auth/login', data);
        return res.data;
    }
}
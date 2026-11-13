import axios, {type InternalAxiosRequestConfig} from "axios";
import store from "../store/store.ts";
import {logout} from "../store/slices/user.ts";

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5501',
    withCredentials: true,
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<void> | null = null;

const refreshSession = (): Promise<void> => {
    refreshPromise ??= api
        .post('/auth/refresh')
        .then(() => undefined)
        .finally(() => {
            refreshPromise = null;
        });
    return refreshPromise;
};

api.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        if (!axios.isAxiosError(error) || !error.config) return Promise.reject(error);

        const original = error.config as RetriableConfig;
        const isAuthCall = original.url?.startsWith('/auth/');

        if (error.response?.status !== 401 || original._retry || isAuthCall) {
            return Promise.reject(error);
        }

        original._retry = true;
        try {
            await refreshSession();
        } catch (refreshError) {
            store.dispatch(logout());
            return Promise.reject(refreshError);
        }
        return api(original);
    },
);

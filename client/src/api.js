import axios from 'axios';
import { API_URL } from './config';

let memoryCsrfToken = null;

export const setCsrfToken = (token) => {
    memoryCsrfToken = token || null;
};

const getCookieValue = (name) => {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
};

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true
});

api.interceptors.request.use((config) => {
    const method = (config.method || 'get').toUpperCase();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        const csrfToken = memoryCsrfToken || getCookieValue('csrfToken');
        if (csrfToken) {
            config.headers['X-CSRF-Token'] = csrfToken;
        }
    }
    return config;
});

let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const url = originalRequest?.url || '';
        const isAuthEndpoint =
            url.includes('/auth/login') ||
            url.includes('/auth/refresh') ||
            url.includes('/auth/logout');

        if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
            originalRequest._retry = true;
            try {
                if (!refreshPromise) {
                    refreshPromise = api.post('/auth/refresh').then((res) => {
                        if (res.data?.csrfToken) {
                            setCsrfToken(res.data.csrfToken);
                        }
                        return res;
                    }).finally(() => {
                        refreshPromise = null;
                    });
                }
                await refreshPromise;
                return api(originalRequest);
            } catch (refreshError) {
                setCsrfToken(null);
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;

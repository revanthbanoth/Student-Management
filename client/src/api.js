import axios from 'axios';
import { API_URL } from './config';

let memoryCsrfToken = null;

export const setCsrfToken = (token) => {
    memoryCsrfToken = token || null;
};

export const setAuthTokens = ({ accessToken, refreshToken } = {}) => {
    if (accessToken) {
        sessionStorage.setItem('accessToken', accessToken);
    }
    if (refreshToken) {
        sessionStorage.setItem('refreshToken', refreshToken);
    }
};

export const getAccessToken = () => sessionStorage.getItem('accessToken');
export const getRefreshToken = () => sessionStorage.getItem('refreshToken');

export const setSessionUser = (user) => {
    if (user) {
        sessionStorage.setItem('sessionUser', JSON.stringify(user));
    } else {
        sessionStorage.removeItem('sessionUser');
    }
};

export const getSessionUser = () => {
    try {
        const raw = sessionStorage.getItem('sessionUser');
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const clearAuthTokens = () => {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('sessionUser');
    sessionStorage.removeItem('dashboardStatsCache');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
};

const getCookieValue = (name) => {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
};

// Free-tier Render cold-start detector
let pendingSlowCount = 0;
const wakeListeners = new Set();
const notifyWake = () => {
    const waking = pendingSlowCount > 0;
    wakeListeners.forEach((fn) => fn(waking));
};
export const onServerWakeChange = (listener) => {
    wakeListeners.add(listener);
    return () => wakeListeners.delete(listener);
};

const clearWakeTimer = (config) => {
    if (config?._wakeTimer) {
        clearTimeout(config._wakeTimer);
        config._wakeTimer = null;
    }
    if (config?._markedSlow) {
        config._markedSlow = false;
        pendingSlowCount = Math.max(0, pendingSlowCount - 1);
        notifyWake();
    }
};

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true
});

api.interceptors.request.use((config) => {
    const accessToken = getAccessToken();
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }

    const method = (config.method || 'get').toUpperCase();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        const csrfToken = memoryCsrfToken || getCookieValue('csrfToken');
        if (csrfToken) {
            config.headers['X-CSRF-Token'] = csrfToken;
        }
    }

    config._wakeTimer = setTimeout(() => {
        config._markedSlow = true;
        pendingSlowCount++;
        notifyWake();
    }, 4000);
    return config;
});

let refreshPromise = null;

api.interceptors.response.use(
    (response) => {
        clearWakeTimer(response.config);
        return response;
    },
    async (error) => {
        const originalRequest = error.config;
        clearWakeTimer(originalRequest);

        const url = originalRequest?.url || '';
        const isAuthEndpoint =
            url.includes('/auth/login') ||
            url.includes('/auth/refresh') ||
            url.includes('/auth/logout');

        if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
            originalRequest._retry = true;
            try {
                if (!refreshPromise) {
                    const storedRefresh = getRefreshToken();
                    refreshPromise = api.post(
                        '/auth/refresh',
                        storedRefresh ? { refreshToken: storedRefresh } : {}
                    ).then((res) => {
                        if (res.data?.accessToken || res.data?.refreshToken) {
                            setAuthTokens({
                                accessToken: res.data.accessToken,
                                refreshToken: res.data.refreshToken
                            });
                        }
                        if (res.data?.user) {
                            setSessionUser(res.data.user);
                        }
                        if (res.data?.csrfToken) {
                            setCsrfToken(res.data.csrfToken);
                        }
                        return res;
                    }).finally(() => {
                        refreshPromise = null;
                    });
                }
                await refreshPromise;
                const newAccess = getAccessToken();
                if (newAccess) {
                    originalRequest.headers.Authorization = `Bearer ${newAccess}`;
                }
                return api(originalRequest);
            } catch (refreshError) {
                clearAuthTokens();
                setCsrfToken(null);
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;

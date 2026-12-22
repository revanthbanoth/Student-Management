import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, {
    setCsrfToken,
    setAuthTokens,
    clearAuthTokens,
    getAccessToken,
    getRefreshToken,
    getSessionUser,
    setSessionUser
} from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        if (!getAccessToken() && !getRefreshToken()) return null;
        return getSessionUser();
    });
    // Only block on initial check when we have tokens but no cached user summary yet
    const [loading, setLoading] = useState(() => {
        const hasToken = Boolean(getAccessToken() || getRefreshToken());
        return hasToken && !getSessionUser();
    });

    const checkSession = useCallback(async () => {
        // Keep sessions isolated per browser tab so Admin, Teacher & Student tabs never overwrite each other.
        if (!getAccessToken() && !getRefreshToken()) {
            setUser(null);
            setSessionUser(null);
            setCsrfToken(null);
            setLoading(false);
            return;
        }
        try {
            const res = await api.get('/auth/me');
            setUser(res.data.user);
            setSessionUser(res.data.user);
            if (res.data.csrfToken) {
                setCsrfToken(res.data.csrfToken);
            }
        } catch (err) {
            // Only log out when auth is truly rejected (401/403), not on transient cold-start timeouts
            const status = err?.response?.status;
            if (status === 401 || status === 403) {
                setUser(null);
                setCsrfToken(null);
                clearAuthTokens();
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    const login = async (username, password, role) => {
        const res = await api.post('/auth/login', { username, password, role });
        setAuthTokens({
            accessToken: res.data.accessToken,
            refreshToken: res.data.refreshToken
        });
        if (res.data.csrfToken) {
            setCsrfToken(res.data.csrfToken);
        }
        const loggedInUser = {
            id: res.data.id,
            role: res.data.role,
            username: res.data.username,
            mustChangePassword: Boolean(res.data.mustChangePassword)
        };
        setUser(loggedInUser);
        setSessionUser(loggedInUser);
        return loggedInUser;
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch {
            // Even if network fails, clear client state
        } finally {
            setUser(null);
            setCsrfToken(null);
            clearAuthTokens();
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, checkSession }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

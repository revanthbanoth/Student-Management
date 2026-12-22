import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { setCsrfToken, setAuthTokens, clearAuthTokens, getAccessToken, getRefreshToken } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkSession = useCallback(async () => {
        // Keep sessions isolated per browser tab so Admin, Teacher & Student tabs never overwrite each other.
        if (!getAccessToken() && !getRefreshToken()) {
            setUser(null);
            setCsrfToken(null);
            setLoading(false);
            return;
        }
        try {
            const res = await api.get('/auth/me');
            setUser(res.data.user);
            if (res.data.csrfToken) {
                setCsrfToken(res.data.csrfToken);
            }
        } catch {
            setUser(null);
            setCsrfToken(null);
            clearAuthTokens();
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

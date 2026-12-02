// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { api, setAccessToken } from '../services/api';
import type { AdminPermissions } from '../components/layout';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'TENANT';

export interface AuthUser {
    id: string;
    loginId?: string | null;
    name: string;
    email: string;
    phone?: string | null;
    role: UserRole;
    permissions?: AdminPermissions;
}

export interface LoginPayload {
    email: string;
    password: string;
}

interface AuthContextType {
    user: AuthUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (payload: LoginPayload) => Promise<AuthUser>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    // Page reload hone par HttpOnly cookie se session restore karo
    useEffect(() => {
        const restoreSession = async () => {
            try {
                const { data } = await api.post<{ accessToken: string; user: AuthUser }>(
                    '/auth/refresh'
                );
                setAccessToken(data.accessToken);
                setUser(data.user);
            } catch {
                setAccessToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const login = async (payload: LoginPayload): Promise<AuthUser> => {
        try {
            const { data } = await api.post<{ accessToken: string; user: AuthUser }>(
                '/auth/login',
                payload
            );
            setAccessToken(data.accessToken);
            setUser(data.user);
            return data.user;
        } catch (err) {
            if (axios.isAxiosError(err)) {
                throw new Error(err.response?.data?.message || 'Invalid email or password.');
            }
            throw new Error('Login failed.');
        }
    };

    const logout = async (): Promise<void> => {
        try {
            await api.post('/auth/logout');
        } finally {
            setAccessToken(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
};
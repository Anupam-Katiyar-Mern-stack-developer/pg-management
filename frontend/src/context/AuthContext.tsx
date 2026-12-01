
import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

import {
  loginApi,
  registerAdminApi,
  type AuthUser,
  type RegisterAdminPayload,
  type UserRole,
} from '../services/auth.service';

export type { AuthUser, RegisterAdminPayload, UserRole };

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<AuthUser>;
  loginDemo: (user: AuthUser, token: string) => void;
  registerAdmin: (payload: RegisterAdminPayload) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || fallback;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return fallback;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {

  // Token ko LocalStorage se read karna
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('stayflow_token')
  );

  // User ko LocalStorage se read karna
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('stayflow_user');

    try {
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  // Token aur user save karne ka common function
  const saveSession = (newToken: string, newUser: AuthUser) => {
    setToken(newToken);
    setUser(newUser);

    localStorage.setItem('stayflow_token', newToken);
    localStorage.setItem('stayflow_user', JSON.stringify(newUser));
  };

  // Login API

  const login = async (
    email: string,
    password: string
  ): Promise<AuthUser> => {
    try {
      const res = await loginApi({
        email,
        password,
      });

      saveSession(res.token, res.user);

      return res.user;

    } catch (err) {
      throw new Error(
        extractErrorMessage(err, 'Invalid email or password.')
      );
    }
  };


  // Demo login

  // Admin registration
  const registerAdmin = async (
    payload: RegisterAdminPayload
  ): Promise<AuthUser> => {
    try {
      const res = await registerAdminApi(payload);

      saveSession(res.token, res.user);

      return res.user;
    } catch (err) {
      throw new Error(
        extractErrorMessage(err, 'Registration failed.')
      );
    }
  };

  // Logout
  const logout = () => {
    setToken(null);
    setUser(null);

    localStorage.removeItem('stayflow_token');
    localStorage.removeItem('stayflow_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        registerAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
};

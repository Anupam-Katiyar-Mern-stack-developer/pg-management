import { createContext, useContext, useState, ReactNode } from "react";
import { TOKEN_STORAGE_KEY } from "../services/api";

// Replace or import your actual AuthUser type
export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (userData: AuthUser, token: string) => void;
  logout: () => void;
}

const STORAGE_KEY = "auth_user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ✅ Ensure `export` is right here
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData: AuthUser, token: string) => {
    setUser(userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// src/context/AuthContext.tsx (ye type aur function add karo)

export interface RegisterAdminPayload {
  name: string;
  email: string;
  phone: string;
  pgName: string;
  city: string;
  password: string;
}

// AuthContextType interface ke andar ye line add karo:
// registerAdmin: (payload: RegisterAdminPayload) => Promise<void>;

// AuthProvider component ke andar ye function add karo:
const registerAdmin = async (payload: RegisterAdminPayload): Promise<void> => {
  // Real API connect hone par:
  // const { data } = await api.post('/auth/register-admin', payload);
  // setUser(data.user);
  // localStorage.setItem('stayflow_token', data.token);

  return new Promise((resolve) => {
    setTimeout(() => {
      const newAdminUser = {
        id: `adm-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        role: 'ADMIN' as const,
        permissions: {
          allowed_pg_count: 1,
          can_use_invoicing: true,
          can_use_ticketing: true,
          can_use_online_payment: false,
        },
      };

      setUser(newAdminUser);
      localStorage.setItem('stayflow_user', JSON.stringify(newAdminUser));
      resolve();
    }, 400);
  });
};

// Aur <AuthContext.Provider value={{ user, isAuthenticated, login, logout, registerAdmin }}> mein pass kar do.
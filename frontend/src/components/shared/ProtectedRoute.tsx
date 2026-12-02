// src/components/shared/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ROLE_DASHBOARD_MAP: Record<string, string> = {
    SUPER_ADMIN: '/super-admin/dashboard',
    ADMIN: '/admin/dashboard',
    TENANT: '/tenant/dashboard',
};

interface ProtectedRouteProps {
    allowedRoles: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
    const auth = useAuth() as {
        user?: { role?: string } | null;
        loading?: boolean;
    };
    const location = useLocation();

    if (auth?.loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
                Loading...
            </div>
        );
    }

    const user = auth?.user;
    const normalizedRole = user?.role?.toUpperCase();

    if (!user || !normalizedRole) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());
    if (!normalizedAllowed.includes(normalizedRole)) {
        return (
            <Navigate
                to={ROLE_DASHBOARD_MAP[normalizedRole] || '/login'}
                replace
            />
        );
    }

    return <Outlet />;
};
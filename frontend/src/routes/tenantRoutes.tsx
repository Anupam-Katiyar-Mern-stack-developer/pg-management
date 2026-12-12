// src/routes/tenantRoutes.tsx
import React from 'react';
import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { TenantLayout } from '../components/layout';
import { ProtectedRoute } from '../components/shared/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import  TenantDashboardPage  from '../pages/tenant/TenantDashboardPage';
import  TenantInvoicesPage  from '../pages/tenant/TenantInvoicesPage';
import  TenantSupportPage from '../pages/tenant/TenantTicketsPage';
import TenantProfilePage from '../pages/tenant/TenantProfilePage';

const TenantLayoutWrapper: React.FC = () => {
    const { user } = useAuth();

    return (
        <TenantLayout
            tenantName={user?.name || 'Tenant'}
            roomLabel={user?.loginId || 'Assigned Room'}
        />
    );
};

export const tenantRoutes: RouteObject[] = [
    {
        path: '/tenant',
        element: <ProtectedRoute allowedRoles={['TENANT']} />,
        children: [
            {
                element: <TenantLayoutWrapper />,
                children: [
                    { index: true, element: <Navigate to="/tenant/dashboard" replace /> },
                    { path: 'dashboard', element: <TenantDashboardPage /> },
                    { path: 'invoices', element: <TenantInvoicesPage /> },
                    { path: 'tickets', element: <TenantSupportPage /> },
                    { path: 'profile', element: <TenantProfilePage /> },
                ],
            },
        ],
    },
];
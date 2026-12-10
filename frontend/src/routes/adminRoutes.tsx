// src/routes/adminRoutes.tsx
import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout';
import { ProtectedRoute } from '../components/shared/ProtectedRoute';
import  PgAdminDashboardPage  from '../pages/admin/AdminDashboardPage';
import { MyPropertiesPage } from '../pages/admin/MyPropertiesPage';
import TenantsPage from '../pages/admin/TenantsPage';
import TenantDetailsPage from '../pages/admin/TenantDetailsPage';
import { VisitLeadsPage } from '../pages/admin/VisitLeadsPage';
import { LeadDetailsPage } from '../pages/admin/LeadDetailsPage';

import { AdminTenantTicketsPage } from '../pages/admin/AdminTenantTicketsPage';
import { AccountSettingsPage } from '../pages/shared/AccountSettingsPage';
import { SuperAdminSupportPage } from '../pages/admin/SuperAdminSupportPage';
import PgAdminProfilePage from '../pages/admin/PgAdminProfilePage';
import PgAdminInvoicesPage from '../pages/admin/AdminInvoicesPage';

export const adminRoutes: RouteObject[] = [
    {
        path: '/admin',
        element: <ProtectedRoute allowedRoles={['ADMIN']} />,
        children: [
            {
                element: <AdminLayout />,
                children: [
                    { index: true, element: <Navigate to="/admin/dashboard" replace /> },
                    { path: 'dashboard', element: <PgAdminDashboardPage /> },
                    { path: 'properties', element: <MyPropertiesPage /> },
                    { path: 'tenants', element: <TenantsPage /> },
                    { path: 'tenants/:id', element: <TenantDetailsPage /> },
                    { path: 'leads', element: <VisitLeadsPage /> },
                    { path: 'leads/:id', element: <LeadDetailsPage /> },
                    { path: 'invoices', element: <PgAdminInvoicesPage /> },
                    { path: 'tickets', element: <AdminTenantTicketsPage /> },
                    { path: 'support', element: <SuperAdminSupportPage /> },
                    { path: 'profile-settings', element: <PgAdminProfilePage /> },
                ],
            },
        ],
    },
];
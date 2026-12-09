// src/routes/superAdminRoutes.tsx
import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout';
import { ProtectedRoute } from '../components/shared/ProtectedRoute';
import  SuperAdminDashboardPage  from '../pages/super-admin/SuperAdminDashboardPage';
import { ManageAdminsPage } from '../pages/super-admin/ManageAdminsPage';
import { AllPropertiesPage } from '../pages/super-admin/AllPropertiesPage';
import { AllTenantsPage } from '../pages/super-admin/AllTenantsPage';
import { SuperAdminTenantDetailsPage } from '../pages/super-admin/SuperAdminTenantDetailsPage';
import { AdminSupportPage } from '../pages/super-admin/AdminSupportPage';
import { SiteSettingsSeoPage } from '../pages/super-admin/SiteSettingsSeoPage';
import { SuperAdminPropertyDetailsPage } from '../pages/super-admin/SuperAdminPropertyDetailsPage';
import SuperAdminProfilePage from '../pages/super-admin/SuperAdminProfilePage';

export const superAdminRoutes: RouteObject[] = [
    {
        path: '/super-admin',
        element: <ProtectedRoute allowedRoles={['SUPER_ADMIN']} />,
        children: [
            {
                element: <AdminLayout role="SUPER_ADMIN" />,
                children: [
                    { index: true, element: <Navigate to="/super-admin/dashboard" replace /> },
                    { path: 'dashboard', element: <SuperAdminDashboardPage /> },
                    { path: 'admins', element: <ManageAdminsPage /> },
                    { path: 'properties', element: <AllPropertiesPage /> },
                    { path: 'properties/:propertyId', element: <SuperAdminPropertyDetailsPage /> },
                    { path: 'tenants', element: <AllTenantsPage /> },
                    { path: 'tenants/:tenantId', element: <SuperAdminTenantDetailsPage /> },
                    { path: 'support', element: <AdminSupportPage /> },
                    { path: 'settings', element: <SiteSettingsSeoPage /> },
                    { path: 'Profile-settings', element: <SuperAdminProfilePage /> },
                ],
            },
        ],
    },
];
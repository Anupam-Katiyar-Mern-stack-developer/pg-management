// src/routes/adminRoutes.tsx
import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout';
import { ProtectedRoute } from '../components/shared/ProtectedRoute';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { MyPropertiesPage } from '../pages/admin/MyPropertiesPage';
import TenantsPage from '../pages/admin/TenantsPage';
import TenantDetailsPage from '../pages/admin/TenantDetailsPage';
import { VisitLeadsPage } from '../pages/admin/VisitLeadsPage';
import { LeadDetailsPage } from '../pages/admin/LeadDetailsPage';
import { AdminInvoicesPage } from '../pages/admin/AdminInvoicesPage';
import { AdminTenantTicketsPage } from '../pages/admin/AdminTenantTicketsPage';
import { ContactSuperAdminPage } from '../pages/admin/ContactSuperAdminPage';
import { AccountSettingsPage } from '../pages/shared/AccountSettingsPage';

export const adminRoutes: RouteObject[] = [
    {
        path: '/admin',
        element: <ProtectedRoute allowedRoles={['ADMIN']} />,
        children: [
            {
                element: <AdminLayout />,
                children: [
                    { index: true, element: <Navigate to="/admin/dashboard" replace /> },
                    { path: 'dashboard', element: <AdminDashboardPage /> },
                    { path: 'properties', element: <MyPropertiesPage /> },
                    { path: 'tenants', element: <TenantsPage /> },
                    { path: 'tenants/:id', element: <TenantDetailsPage /> },
                    { path: 'leads', element: <VisitLeadsPage /> },
                    { path: 'leads/:id', element: <LeadDetailsPage /> },
                    { path: 'invoices', element: <AdminInvoicesPage /> },
                    { path: 'tickets', element: <AdminTenantTicketsPage /> },
                    { path: 'support', element: <ContactSuperAdminPage /> },
                    { path: 'profile-settings', element: <AccountSettingsPage /> },
                ],
            },
        ],
    },
];
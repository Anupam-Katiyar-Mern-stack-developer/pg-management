// src/routes/adminRoutes.tsx
import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { AdminLayout, type AdminPermissions } from '../components/layout';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { MyPropertiesPage } from '../pages/admin/MyPropertiesPage';
import TenantsPage from '../pages/admin/TenantsPage';
import TenantDetailsPage from '../pages/admin/TenantDetailsPage';
import { VisitLeadsPage } from '../pages/admin/VisitLeadsPage';
import { LeadDetailsPage } from '../pages/admin/LeadDetailsPage';
import { AdminInvoicesPage } from '../pages/admin/AdminInvoicesPage';
import { AdminTenantTicketsPage } from '../pages/admin/AdminTenantTicketsPage';
import { ContactSuperAdminPage } from '../pages/admin/ContactSuperAdminPage';

// Temporary mock permissions (baad mein Auth Context se aayega)
const mockAdminPermissions: AdminPermissions = {
    allowed_pg_count: 2,
    can_use_invoicing: true,
    can_use_ticketing: true,
    can_use_online_payment: false,
};

export const adminRoutes: RouteObject[] = [
    {
        path: '/admin',
        element: (
            <AdminLayout
                role="ADMIN"
                userName="Anupam PG Owner"
                permissions={mockAdminPermissions}
            />
        ),
        children: [
            { index: true, element: <Navigate to="/admin/dashboard" replace /> },
            { path: 'dashboard', element: <AdminDashboardPage /> },
            { path: 'properties', element: <MyPropertiesPage /> },
            { path: 'tenants', element: <TenantsPage/>},
            { path: 'tenants/:id', element: <TenantDetailsPage/>},
            { path: 'leads', element: <VisitLeadsPage/>},
            { path: 'leads/:id', element: <LeadDetailsPage/>},
            { path: 'invoices', element:  <AdminInvoicesPage/>},
            { path: 'tickets', element: <AdminTenantTicketsPage/> },
            { path: 'support', element: <ContactSuperAdminPage/> },
        ],
    },
];
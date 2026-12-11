// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import homeReducer from './slices/home.slice';
import tenantReducer from './slices/tenantSlice';
import superAdminReducer from './slices/superAdminSlice';
import adminReducer from './slices/adminSlice';
import adminLeadsReducer from './slices/admin/adminLeadsSlice';
import adminInvoicesReducer from './slices/admin/adminInvoicesSlice';
import adminTicketsReducer from './slices/admin/adminTicketsSlice';

import tenantDashboardReducer from './slices/tenant/tenantDashboardSlice';
import tenantInvoiceReducer from './slices/tenant/tenantInvoiceSlice';


import adminSupportReducer from './slices/admin/adminSupportSlice';
import pgDetailsReducer from './slices/pgDetailsSlice';
import pgAdminPropertiesReducer from './slices/pgAdmin/properties.slice';
import pgAdminSupportReducer from './slices/pgAdmin/support.slice';
import manageAdminsReducer from './slices/superAdmin/manageAdmins.slice';
import pgAdminTenantReducer from './slices/pgAdmin/pgAdminTenantSlice';
import pgAdminDashboardReducer from './slices/pgAdmin/pgAdminDashboardSlice';
import pgAdminProfileReducer from './slices/pgAdmin/pgAdminProfileSlice';
import pgAdminInvoiceReducer from './slices/pgAdmin/pgAdminInvoiceSlice';


import siteSettingsReducer from './slices/superAdmin/siteSettings.slice';
import superAdminTenantsReducer from './slices/superAdmin/tenants.slice';
import superAdminPropertiesReducer from './slices/superAdmin/properties.slice';
import superAdminSupportReducer from './slices/superAdmin/support.slice';
import superAdminDashboardReducer from './slices/superAdmin/superAdminDashboardSlice';
import superAdminProfileReducer from './slices/superAdmin/superAdminProfileSlice';

export const store = configureStore({
  reducer: {
    home: homeReducer,
    tenant: tenantReducer,
    superAdmin: superAdminReducer,
    admin: adminReducer,
    adminLeads: adminLeadsReducer,
    adminInvoices: adminInvoicesReducer,
    adminTickets: adminTicketsReducer,
    adminSupport: adminSupportReducer,
    pgDetails: pgDetailsReducer,

    tenantDashboard: tenantDashboardReducer,
    tenantInvoice: tenantInvoiceReducer,

    

    manageAdmins: manageAdminsReducer,
    siteSettings: siteSettingsReducer,
    superAdminTenants: superAdminTenantsReducer,
    superAdminProperties: superAdminPropertiesReducer,
    superAdminSupport: superAdminSupportReducer,
    superAdminDashboard: superAdminDashboardReducer,
    superAdminProfile: superAdminProfileReducer,

    pgAdminDashboard: pgAdminDashboardReducer,
    pgAdminProperties: pgAdminPropertiesReducer,
    pgAdminSupport: pgAdminSupportReducer,
    pgAdminTenant: pgAdminTenantReducer,
    pgAdminInvoice: pgAdminInvoiceReducer,
    pgAdminProfile: pgAdminProfileReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
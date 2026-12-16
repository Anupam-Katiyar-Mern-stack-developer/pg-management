// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';

import pgDetailsReducer from './slices/public/pgDetailsSlice';
import homeSlice from './slices/public/home.slice';
import searchReducer from './slices/public/search.slice';


import tenantDashboardReducer from './slices/tenant/tenantDashboardSlice';
import tenantInvoiceReducer from './slices/tenant/tenantInvoiceSlice';
import tenantSupportReducer from './slices/tenant/tenantSupportSlice';
import tenantProfileReducer from './slices/tenant/tenantProfileSlice';


import manageAdminsReducer from './slices/superAdmin/manageAdmins.slice';
import pgAdminPropertiesReducer from './slices/pgAdmin/properties.slice';
import pgAdminSupportReducer from './slices/pgAdmin/support.slice';
import pgAdminTenantReducer from './slices/pgAdmin/pgAdminTenantSlice';
import pgAdminDashboardReducer from './slices/pgAdmin/pgAdminDashboardSlice';
import pgAdminProfileReducer from './slices/pgAdmin/pgAdminProfileSlice';
import pgAdminInvoiceReducer from './slices/pgAdmin/pgAdminInvoiceSlice';
import pgAdminLeadsReducer from './slices/pgAdmin/pgAdminLeads.slice';

import siteSettingsReducer from './slices/superAdmin/siteSettings.slice';
import superAdminTenantsReducer from './slices/superAdmin/tenants.slice';
import superAdminPropertiesReducer from './slices/superAdmin/properties.slice';
import superAdminSupportReducer from './slices/superAdmin/support.slice';
import superAdminDashboardReducer from './slices/superAdmin/superAdminDashboardSlice';
import superAdminProfileReducer from './slices/superAdmin/superAdminProfileSlice';


import forgotPasswordReducer from './slices/auth/forgotPasswordSlice';
import publicPgReducer from './slices/public/home.slice';

export const store = configureStore({
  reducer: {
    home:homeSlice,
    pgDetails: pgDetailsReducer,
    search: searchReducer,
    
    tenantDashboard: tenantDashboardReducer,
    tenantInvoice: tenantInvoiceReducer,
    tenantSupport: tenantSupportReducer,
    tenantProfile: tenantProfileReducer,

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
    adminLeads: pgAdminLeadsReducer,

    forgotPassword: forgotPasswordReducer,
    publicPg: publicPgReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
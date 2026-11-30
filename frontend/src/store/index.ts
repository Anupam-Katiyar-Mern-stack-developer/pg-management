// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import homeReducer from './slices/home.slice';
import tenantReducer from './slices/tenantSlice';
import superAdminReducer from './slices/superAdminSlice';
import adminReducer from './slices/adminSlice';
import adminLeadsReducer from './slices/admin/adminLeadsSlice';
import adminInvoicesReducer from './slices/admin/adminInvoicesSlice';
import adminTicketsReducer from './slices/admin/adminTicketsSlice';
import adminSupportReducer from './slices/admin/adminSupportSlice';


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
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
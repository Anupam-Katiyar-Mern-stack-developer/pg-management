// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import homeReducer from './slices/home.slice';
import tenantReducer from './slices/tenantSlice';
import superAdminReducer from './slices/superAdminSlice';
import adminReducer from './slices/adminSlice';
import adminLeadsReducer from './slices/admin/adminLeadsSlice';

export const store = configureStore({
  reducer: {
    home: homeReducer,
    tenant: tenantReducer,
    superAdmin: superAdminReducer,
    admin: adminReducer,
    adminLeads: adminLeadsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
// backend/src/app.ts
import morgan from 'morgan';
import express, { Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from "./routes/auth/auth.routes";
import superAdminRoutes from './routes/superAdmin/superAdmin.routes.js';
import superAdminProfileRoutes from './routes/superAdmin/superAdminProfile.routes.js';

import pgAdminRoutes from "./routes/pgAdmin/pgAdminProperties.routes";
import pgAdminSupportRoutes from './routes/pgAdmin/pgAdminSupport.routes.js';
import pgAdminTicketsRoutes from './routes/pgAdmin/pgAdminTickets.routes.js';
import pgAdminDashboardRoutes from "./routes/pgAdmin/pgAdminDashboard.routes.js";
import pgAdminProfileRoutes from "./routes/pgAdmin/pgAdminProfile.routes"
import pgAdminInvoicesRoutes from "./routes/pgAdmin/pgAdminInvoices.routes";
import adminLeadsRoutes from './routes/pgAdmin/adminLeads.routes.js';

import tenantTicketsRoutes from './routes/tenant/tenantTickets.routes.js';
import publicSiteSettingsRoutes from './routes/public/publicSiteSettings.routes.js';
import tenantRegisterRoutes from "./routes/pgAdmin/pgAdminTenants.routes";
import tenantDashboardRoutes from "./routes/tenant/tenantDashboard.routes";
import tenantInvoicesRoutes from './routes/tenant/tenantInvoices.routes.js';
import tenantSupportRoutes from './routes/tenant/tenantSupport.routes.js';
import tenantProfileRoutes from './routes/tenant/tenantProfile.routes.js';

import forgotPasswordRoutes from './routes/auth/forgotPassword.routes.js';
import publicPgRoutes from './routes/public/publicPg.routes.js';
import publicSearchRoutes from './routes/public/publicSearch.routes.js';

const app = express();

// Middlewares
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser());


// Base Route
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'PG Management API is ready 🚀' });
});
app.use('/api/auth', authRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use("/api/pg-admin/properties", pgAdminRoutes);
app.use('/api/super-admin/profile', superAdminProfileRoutes);
// PG Admin -> Super Admin Support
app.use('/api/pg-admin/support', pgAdminSupportRoutes);
// Tenant <-> PG Admin Tickets
app.use('/api/pg-admin/tickets', pgAdminTicketsRoutes);
app.use('/api/tenant/tickets', tenantTicketsRoutes);
app.use("/api/pg-admin/tenants/", tenantRegisterRoutes);
app.use('/api/pg-admin/dashboard', pgAdminDashboardRoutes);
app.use('/api/pg-admin/profile/', pgAdminProfileRoutes);
app.use('/api/pg-admin/invoices/', pgAdminInvoicesRoutes);
app.use('/api/pg-admin/leads', adminLeadsRoutes);


// Public website settings (Navbar, Footer, Hero, SEO meta tags)
app.use('/api/site-settings', publicSiteSettingsRoutes);
app.use('/api/auth/forgot-password', forgotPasswordRoutes);
app.use('/api/public/hostels', publicPgRoutes);
app.use('/api/public/search', publicSearchRoutes);


app.use('/api/tenant/dashboard', tenantDashboardRoutes);
app.use('/api/tenant/invoices', tenantInvoicesRoutes);
app.use('/api/tenant/support', tenantSupportRoutes);
app.use('/api/tenant/profile', tenantProfileRoutes);

export default app;
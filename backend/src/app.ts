// backend/src/app.ts
import morgan from 'morgan';
import express, { Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from "./routes/auth/auth.routes";
import superAdminRoutes from './routes/superAdmin/superAdmin.routes.js';
import pgAdminRoutes from "./routes/pgAdmin/pgAdminProperties.routes";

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
app.use("/api/pg-admin/properties",pgAdminRoutes);




export default app;
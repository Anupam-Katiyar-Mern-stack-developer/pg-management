// backend/src/app.ts
import morgan from 'morgan';
import express, { Request, Response } from 'express';
import cors from 'cors';
import authRoutes from "./routes/auth/auth.routes";
import cookieParser from 'cookie-parser';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser());


// Base Route
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'PG Management API is ready 🚀' });
});
app.use('/api/auth', authRoutes);




export default app;
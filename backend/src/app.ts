// backend/src/app.ts
import express, { Request, Response } from 'express';
import cors from 'cors';
import authRoutes from "./routes/auth/auth.routes";


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Base Route
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'PG Management API is ready 🚀' });
});
app.use('/api/auth', authRoutes);




export default app;
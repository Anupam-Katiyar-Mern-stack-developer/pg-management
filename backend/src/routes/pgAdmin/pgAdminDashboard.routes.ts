// src/routes/pgAdmin/pgAdminDashboard.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { getPgAdminDashboardController } from '../../controllers/pgAdmin/dashboard/getPgAdminDashboard.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

// GET /api/pg-admin/dashboard
router.get('/', getPgAdminDashboardController);

export default router;
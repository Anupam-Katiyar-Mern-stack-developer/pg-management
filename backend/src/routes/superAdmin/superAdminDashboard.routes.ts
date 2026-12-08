// src/routes/superAdmin/superAdminDashboard.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { getSuperAdminDashboardController } from '../../controllers/superAdmin/dashboard/getSuperAdminDashboard.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('SUPER_ADMIN'));

// GET /api/super-admin/dashboard
router.get('/', getSuperAdminDashboardController);

export default router;
// src/routes/tenant/tenantDashboard.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { getTenantDashboardController } from '../../controllers/tenant/dashboard/getTenantDashboard.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('TENANT'));

// GET /api/tenant/dashboard
router.get('/', getTenantDashboardController);

export default router;
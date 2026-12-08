// src/routes/superAdmin/superAdmin.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { getAllPgAdminsController } from '../../controllers/superAdmin/getAllPgAdmins.controller.js';
import { approvePgAdminController } from '../../controllers/superAdmin/approvePgAdmin.controller.js';
import { rejectPgAdminController } from '../../controllers/superAdmin/rejectPgAdmin.controller.js';
import { togglePgAdminStatusController } from '../../controllers/superAdmin/togglePgAdminStatus.controller.js';
import { updatePgAdminPermissionsController } from '../../controllers/superAdmin/updatePgAdminPermissions.controller.js';
import superAdminTenantsRoutes from './superAdminTenants.routes.js';
import superAdminPropertiesRoutes from './superAdminProperties.routes.js';
import superAdminSupportRoutes from './superAdminSupport.routes.js';
import superAdminSettingsRoutes from './superAdminSettings.routes.js';
import superAdminDashboardRoutes from "./superAdminDashboard.routes.js"
const router = Router();

router.use(verifyToken, authorizeRoles('SUPER_ADMIN'));

// PG Admins Management
router.get('/admins', getAllPgAdminsController);
router.patch('/admins/:adminId/approve', approvePgAdminController);
router.patch('/admins/:adminId/reject', rejectPgAdminController);
router.patch('/admins/:adminId/status', togglePgAdminStatusController);
router.patch('/admins/:adminId/permissions', updatePgAdminPermissionsController);

// All Tenants Management
router.use('/tenants', superAdminTenantsRoutes);

// All Hostels & PGs Management (Complaints, Block & Penalty)
router.use('/properties', superAdminPropertiesRoutes);

router.use('/support', superAdminSupportRoutes);


router.use('/settings', superAdminSettingsRoutes);

router.use("/dashboard", superAdminDashboardRoutes);

export default router;
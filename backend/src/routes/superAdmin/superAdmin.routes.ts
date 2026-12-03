// src/routes/superAdmin/superAdmin.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { getAllPgAdminsController } from '../../controllers/superAdmin/getAllPgAdmins.controller.js';
import { approvePgAdminController } from '../../controllers/superAdmin/approvePgAdmin.controller.js';
import { rejectPgAdminController } from '../../controllers/superAdmin/rejectPgAdmin.controller.js';

const router = Router();

// Sabhi Super Admin routes ke liye JWT + SUPER_ADMIN role mandatory
router.use(verifyToken, authorizeRoles('SUPER_ADMIN'));

router.get('/admins', getAllPgAdminsController);
router.patch('/admins/:adminId/approve', approvePgAdminController);
router.patch('/admins/:adminId/reject', rejectPgAdminController);

export default router;
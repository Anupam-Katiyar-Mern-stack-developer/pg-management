// src/routes/superAdmin/superAdminProfile.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import {
    getSuperAdminProfileController,
    updateSuperAdminProfileController,
    changeSuperAdminPasswordController,
} from '../../controllers/superAdmin/profile/superAdminProfile.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('SUPER_ADMIN'));

// Super Admin Own Profile & Security Settings
router.get('/', getSuperAdminProfileController);
router.patch('/', updateSuperAdminProfileController);
router.patch('/change-password', changeSuperAdminPasswordController);

export default router;
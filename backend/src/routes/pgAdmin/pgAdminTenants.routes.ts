// src/routes/pgAdmin/pgAdminTenants.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { uploadMultipleImages } from '../../middlewares/upload/uploadImages.middleware.js';
import { createTenantController } from '../../controllers/pgAdmin/tenant/create_tenant.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

// Tenant Register Route -> POST /api/pg-admin/tenants
router.post('/', uploadMultipleImages, createTenantController);

export default router;
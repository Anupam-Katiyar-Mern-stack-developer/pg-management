// src/routes/pgAdmin/pgAdminTenants.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { uploadMultipleImages } from '../../middlewares/upload/uploadImages.middleware.js';
import { getMyTenantsController } from '../../controllers/pgAdmin/tenant/getMyTenants.controller.js';
import { createTenantController } from '../../controllers/pgAdmin/tenant/create_tenant.controller.js';
import { toggleBlockTenantController } from '../../controllers/pgAdmin/tenant/toggleBlockTenant.controller.js';
import { deleteTenantController } from '../../controllers/pgAdmin/tenant/deleteTenant.controller.js';
import { getTenantDetailsController } from '../../controllers/pgAdmin/tenant/getTenantDetails.controller.js';
const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

// Tenant CRUD & Block Actions
router.get('/', getMyTenantsController);
router.get('/:tenantId', getTenantDetailsController);
router.post('/register', uploadMultipleImages, createTenantController);
router.patch('/:tenantId/block', toggleBlockTenantController);
router.delete('/:tenantId', deleteTenantController);

export default router;
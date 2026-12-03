// src/routes/superAdmin/superAdminTenants.routes.ts
import { Router } from 'express';
import { getAllTenantsController } from '../../controllers/superAdmin/tenants/getAllTenants.controller.js';
import { getTenantFullDetailsController } from '../../controllers/superAdmin/tenants/getTenantFullDetails.controller.js';
import { toggleTenantBlockController } from '../../controllers/superAdmin/tenants/toggleTenantBlock.controller.js';

const router = Router();

router.get('/', getAllTenantsController);
router.get('/:tenantId', getTenantFullDetailsController);
router.patch('/:tenantId/block', toggleTenantBlockController);

export default router;
// src/routes/tenant/tenantSupport.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import {
    getTenantSupportIssuesController,
    createTenantSupportIssueController,
    deleteTenantSupportIssueController,
} from '../../controllers/tenant/support/tenantSupport.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('TENANT'));

// Tenant Support & Complaints
router.get('/', getTenantSupportIssuesController);
router.post('/', createTenantSupportIssueController);
router.delete('/:issueId', deleteTenantSupportIssueController);

export default router;
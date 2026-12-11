// src/routes/tenant/tenantInvoices.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import {
    getTenantInvoicesController,
    getTenantInvoiceByIdController,
} from '../../controllers/tenant/invoice/tenantInvoices.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('TENANT'));

// GET /api/tenant/invoices
router.get('/', getTenantInvoicesController);

// GET /api/tenant/invoices/:invoiceId
router.get('/:invoiceId', getTenantInvoiceByIdController);

export default router;
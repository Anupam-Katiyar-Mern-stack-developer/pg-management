// src/routes/pgAdmin/pgAdminInvoices.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import {
    generateSingleTenantInvoiceController,
    generateBulkTenantInvoicesController,
} from '../../controllers/pgAdmin/invoice/generateTenantInvoice.controller.js';
import { getPgAdminInvoicesController } from '../../controllers/pgAdmin/invoice/getPgAdminInvoices.controller.js';
import { markInvoicePaidController } from '../../controllers/pgAdmin/invoice/markInvoicePaid.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

router.get('/', getPgAdminInvoicesController);
router.post('/generate', generateSingleTenantInvoiceController);
router.post('/generate-bulk', generateBulkTenantInvoicesController);
router.patch('/:invoiceId/mark-paid', markInvoicePaidController);

export default router;
// src/routes/admin/adminLeads.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import {
    getAdminLeadsController,
    updateAdminLeadStatusController,
    // deleteAdminLeadController,
} from '../../controllers/pgAdmin/leads/adminLeads.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

// PG Admin Visit Leads & Inquiries
router.get('/', getAdminLeadsController);
router.patch('/:leadId', updateAdminLeadStatusController);
// router.delete('/:leadId', deleteAdminLeadController);

export default router;
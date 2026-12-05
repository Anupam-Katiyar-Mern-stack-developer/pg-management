// src/routes/superAdmin/superAdminSupport.routes.ts
import { Router } from 'express';
import { getAllSuperAdminSupportTicketsController } from '../../controllers/superAdmin/support/getAllSuperAdminSupportTickets.controller.js';
import { getSuperAdminSupportDetailsController } from '../../controllers/superAdmin/support/getSuperAdminSupportDetails.controller.js';
import { replySuperAdminSupportTicketController } from '../../controllers/superAdmin/support/replySuperAdminSupportTicket.controller.js';
import { updateSuperAdminSupportStatusController } from '../../controllers/superAdmin/support/updateSuperAdminSupportStatus.controller.js';

const router = Router();

router.get('/', getAllSuperAdminSupportTicketsController);
router.get('/:ticketId', getSuperAdminSupportDetailsController);
router.post('/:ticketId/reply', replySuperAdminSupportTicketController);
router.patch('/:ticketId/status', updateSuperAdminSupportStatusController);

export default router;
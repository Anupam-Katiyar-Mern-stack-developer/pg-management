// src/routes/pgAdmin/pgAdminSupport.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { createAdminSupportTicketController } from '../../controllers/pgAdmin/support/createAdminSupportTicket.controller.js';
import { getMyAdminSupportTicketsController } from '../../controllers/pgAdmin/support/getMyAdminSupportTickets.controller.js';
import { getAdminSupportTicketDetailsController } from '../../controllers/pgAdmin/support/getAdminSupportTicketDetails.controller.js';
import { replyAdminSupportTicketController } from '../../controllers/pgAdmin/support/replyAdminSupportTicket.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

router.get('/', getMyAdminSupportTicketsController);
router.post('/', createAdminSupportTicketController);
router.get('/:ticketId', getAdminSupportTicketDetailsController);
router.post('/:ticketId/reply', replyAdminSupportTicketController);

export default router;
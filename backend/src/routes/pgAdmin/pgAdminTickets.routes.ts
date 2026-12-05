// src/routes/pgAdmin/pgAdminTickets.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { getPgAdminTenantTicketsController } from '../../controllers/pgAdmin/tickets/getPgAdminTenantTickets.controller.js';
import { getPgAdminTicketDetailsController } from '../../controllers/pgAdmin/tickets/getPgAdminTicketDetails.controller.js';
import { replyPgAdminTenantTicketController } from '../../controllers/pgAdmin/tickets/replyPgAdminTenantTicket.controller.js';
import { updatePgAdminTicketStatusController } from '../../controllers/pgAdmin/tickets/updatePgAdminTicketStatus.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

router.get('/', getPgAdminTenantTicketsController);
router.get('/:ticketId', getPgAdminTicketDetailsController);
router.post('/:ticketId/reply', replyPgAdminTenantTicketController);
router.patch('/:ticketId/status', updatePgAdminTicketStatusController);

export default router;
// src/routes/tenant/tenantTickets.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';
import { createTenantTicketController } from '../../controllers/tenant/tickets/createTenantTicket.controller.js';
import { getMyTenantTicketsController } from '../../controllers/tenant/tickets/getMyTenantTickets.controller.js';
import { getTenantTicketDetailsController } from '../../controllers/tenant/tickets/getTenantTicketDetails.controller.js';
import { replyTenantTicketController } from '../../controllers/tenant/tickets/replyTenantTicket.controller.js';

const router = Router();

router.use(verifyToken, authorizeRoles('TENANT'));

router.get('/', getMyTenantTicketsController);
router.post('/', createTenantTicketController);
router.get('/:ticketId', getTenantTicketDetailsController);
router.post('/:ticketId/reply', replyTenantTicketController);

export default router;
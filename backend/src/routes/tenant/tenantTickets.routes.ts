// src/routes/tenant/tenantTickets.routes.ts
import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { authorizeRoles } from '../../middlewares/auth/authorizeRoles.middleware.js';


const router = Router();

router.use(verifyToken, authorizeRoles('TENANT'));

export default router;
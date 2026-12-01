// src/routes/auth/auth.routes.ts
import { Router } from 'express';
import { registerAdminController } from '../../controllers/auth/registerAdmin.controller.js';
import { loginController } from '../../controllers/auth/login.controller.js';

const router = Router();

router.post('/register-admin', registerAdminController);
router.post('/login', loginController);

export default router;
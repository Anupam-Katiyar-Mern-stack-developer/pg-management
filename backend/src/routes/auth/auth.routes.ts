// src/routes/auth/auth.routes.ts
import { Router } from 'express';
import { registerAdminController } from '../../controllers/auth/registerAdmin.controller.js';
import { loginController } from '../../controllers/auth/login.controller.js';
import { refreshTokenController } from '../../controllers/auth/refreshToken.controller.js';
import { logoutController } from '../../controllers/auth/logout.controller.js';

const router = Router();

router.post('/register-admin', registerAdminController);
router.post('/login', loginController);
router.post('/refresh', refreshTokenController);
router.post('/logout', logoutController);

export default router;
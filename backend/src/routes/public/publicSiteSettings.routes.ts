// src/routes/public/publicSiteSettings.routes.ts
import { Router } from 'express';
import { getSiteSettingsController } from '../../controllers/superAdmin/settings/getSiteSettings.controller.js';

const router = Router();

router.get('/', getSiteSettingsController);

export default router;
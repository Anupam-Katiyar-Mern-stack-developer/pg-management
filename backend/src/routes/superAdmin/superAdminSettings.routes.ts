// src/routes/superAdmin/superAdminSettings.routes.ts
import { Router } from 'express';
import { uploadSiteAssets } from '../../middlewares/upload/uploadSiteAssets.middleware.js';
import { getSiteSettingsController } from '../../controllers/superAdmin/settings/getSiteSettings.controller.js';
import { updateSiteSettingsController } from '../../controllers/superAdmin/settings/updateSiteSettings.controller.js';

const router = Router();

router.get('/', getSiteSettingsController);
router.patch('/', uploadSiteAssets, updateSiteSettingsController);

export default router;